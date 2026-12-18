"use server";

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { completeLogin, createSession, destroySession, getAdmin, getPending, requireAdmin, requireOwner, revokeUserSessions, setSessionData, updatePending, type AdminUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { hashBackup, newBackupCodes, newSecret, verifyCode } from "@/lib/totp";
import { clearHits, clientIp, hits, rateLimit, recordHit } from "@/lib/security";
import { get, run, UPLOAD_DIR, PRIVATE_DIR } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { columnsOf, LOCALES, resources, SETTING_KEYS } from "@/lib/admin/resources";
import { LINK_ERROR, safeLink } from "@/lib/url";
import { sanitizeSvg } from "@/lib/svg";
import { pathsFor, pingIndexNow } from "@/lib/indexnow";

/** Settings that are links (validated on save, see src/lib/url.ts). */
const SETTING_LINKS: [string, string][] = [["map_url", "Xəritə linki"], ["linkedin", "LinkedIn"], ["facebook", "Facebook"], ["instagram", "Instagram"], ["x", "X (Twitter)"]];

const IMAGE_TYPES: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif" };
const MAX_IMAGE = 5 * 1024 * 1024;

function back(url: string, params: Record<string, string>): never {
  const q = new URLSearchParams(params).toString();
  redirect(`${url}${url.includes("?") ? "&" : "?"}${q}`);
}

/* ---------- Auth ---------- */
// Used when the email is unknown, so a wrong email and a wrong password take the same time.
let dummyHash: string | null = null;
const LOGIN_WINDOW = 15 * 60 * 1000;
const TOO_MANY = "Çox sayda cəhd. 15 dəqiqə sonra yenidən yoxlayın.";

export async function login(formData: FormData) {
  const ip = clientIp(await headers());
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!rateLimit(`login:${ip}`, 8, LOGIN_WINDOW)) {
    await audit("login_locked", null, email, "too many attempts from this IP");
    back("/admin/login", { error: TOO_MANY });
  }
  const password = String(formData.get("password") ?? "").slice(0, 200);
  // Per-account lockout: stops slow brute force spread over many IP addresses.
  const acct = `login-acct:${email}`;
  if (hits(acct, LOGIN_WINDOW) >= 10) {
    await audit("login_locked", null, email, "account locked for 15 minutes");
    back("/admin/login", { error: TOO_MANY });
  }
  const user = get<{ id: number; password_hash: string; totp_enabled: number }>("SELECT id, password_hash, totp_enabled FROM users WHERE lower(email) = ?", email);
  // Unknown email: check against a dummy hash anyway, so both cases take the same time.
  const ok = user ? await verifyPassword(password, user.password_hash) : (await verifyPassword(password, (dummyHash ??= await hashPassword(crypto.randomBytes(16).toString("hex")))), false);
  if (!user || !ok) {
    recordHit(acct);
    await audit("login_failed", null, email, user ? "wrong password" : "unknown email");
    back("/admin/login", { error: "E-poçt və ya şifrə yanlışdır." });
  }
  // Password is right: the panel only opens after the second factor.
  if (user.totp_enabled) {
    await createSession(user.id, "2fa");
    redirect("/admin/login/verify");
  }
  await createSession(user.id, "setup", newSecret()); // first login: set up the authenticator app
  redirect("/admin/login/setup");
}

/* ---------- Two-factor login ---------- */
type TotpUser = { totp_secret: string; totp_last_step: number; backup_codes: string };
const codesOf = (u: { backup_codes: string }): string[] => {
  try {
    const v = JSON.parse(u.backup_codes);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export async function verifyTwoFactor(formData: FormData) {
  const pending = await getPending(["2fa"]);
  if (!pending) redirect("/admin/login");
  const ip = clientIp(await headers());
  const acct = `login-acct:${pending.email.toLowerCase()}`;
  const fails = `2fa-fail:${pending.id}`; // wrong codes per account (5 per 15 min, then the login is cancelled)
  if (hits(fails, LOGIN_WINDOW) >= 5 || !rateLimit(`2fa-ip:${ip}`, 20, LOGIN_WINDOW) || hits(acct, LOGIN_WINDOW) >= 10) {
    await destroySession();
    back("/admin/login", { error: TOO_MANY });
  }
  const code = String(formData.get("code") ?? "").trim().slice(0, 40);
  const u = get<TotpUser>("SELECT totp_secret, totp_last_step, backup_codes FROM users WHERE id = ?", pending.id);
  if (!u) redirect("/admin/login");
  const step = verifyCode(u.totp_secret, code, u.totp_last_step);
  let backupLeft = -1;
  if (step !== null) {
    run("UPDATE users SET totp_last_step = ? WHERE id = ?", step, pending.id); // a code works only once
  } else {
    const codes = codesOf(u);
    const i = codes.indexOf(hashBackup(code));
    if (code.length < 8 || i < 0) {
      recordHit(acct);
      recordHit(fails);
      await audit("2fa_failed", { id: pending.id, email: pending.email }, pending.email, "wrong authenticator/backup code");
      back("/admin/login/verify", { error: "Kod yanlışdır və ya vaxtı keçib." });
    }
    codes.splice(i, 1); // backup codes are single-use
    run("UPDATE users SET backup_codes = ? WHERE id = ?", JSON.stringify(codes), pending.id);
    backupLeft = codes.length;
  }
  clearHits(acct);
  clearHits(fails);
  await completeLogin(pending.id, pending.tokenHash);
  await audit("login", { id: pending.id, email: pending.email }, pending.email, backupLeft >= 0 ? `with a backup code (${backupLeft} left)` : "password + authenticator");
  redirect(backupLeft >= 0 ? `/admin/account?backup=${backupLeft}` : "/admin");
}

export async function confirmTwoFactorSetup(formData: FormData) {
  const pending = await getPending(["setup"]);
  if (!pending) redirect("/admin/login");
  if (!rateLimit(`2fa-setup:${pending.id}`, 10, LOGIN_WINDOW)) {
    await destroySession();
    back("/admin/login", { error: TOO_MANY });
  }
  const secret = pending.data;
  const step = verifyCode(secret, String(formData.get("code") ?? ""));
  if (step === null) back("/admin/login/setup", { error: "Kod uyğun gəlmədi. Tətbiqdəki ən son 6 rəqəmli kodu daxil edin." });
  const codes = newBackupCodes();
  run(
    "UPDATE users SET totp_secret = ?, totp_enabled = 1, totp_last_step = ?, backup_codes = ? WHERE id = ?",
    secret, step, JSON.stringify(codes.map(hashBackup)), pending.id,
  );
  updatePending(pending.tokenHash, "codes", JSON.stringify(codes)); // shown once on the next page
  redirect("/admin/login/setup");
}

export async function finishTwoFactorSetup() {
  const pending = await getPending(["codes"]);
  if (!pending) redirect("/admin/login");
  await revokeUserSessions(pending.id, true); // any session from before 2FA is ended
  await completeLogin(pending.id, pending.tokenHash);
  await audit("2fa_setup", { id: pending.id, email: pending.email }, pending.email, "authenticator set up, first full login");
  redirect("/admin");
}

export async function regenerateBackupCodes() {
  const me = await requireAdmin();
  const codes = newBackupCodes();
  run("UPDATE users SET backup_codes = ? WHERE id = ?", JSON.stringify(codes.map(hashBackup)), me.id);
  await audit("backup_codes", me, me.email, "new backup codes generated");
  await setSessionData(JSON.stringify({ backupCodes: codes }));
  redirect("/admin/account?codes=1");
}


export async function logout() {
  const me = await getAdmin();
  if (me) await audit("logout", me, me.email);
  await destroySession();
  redirect("/admin/login");
}

/* ---------- Images ---------- */
async function saveImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Yalnız PNG, JPG, WEBP və ya GIF şəkillər qəbul olunur.");
  if (file.size > MAX_IMAGE) throw new Error("Şəkil 5 MB-dan böyük olmamalıdır.");
  const buf = Buffer.from(await file.arrayBuffer());
  // Basic magic-number check
  const sig = buf.subarray(0, 12).toString("hex");
  const ok = sig.startsWith("89504e47") || sig.startsWith("ffd8ff") || sig.startsWith("47494638") || (sig.startsWith("52494646") && buf.subarray(8, 12).toString() === "WEBP");
  if (!ok) throw new Error("Şəkil faylı tanınmadı.");
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}

/* ---------- Generic CRUD ---------- */
export async function saveResource(key: string, id: number | null, formData: FormData) {
  await requireAdmin();
  const r = resources[key];
  if (!r) redirect("/admin");
  const base = `/admin/${key}`;
  const editUrl = id ? `${base}/${id}` : `${base}/new`;

  const values: Record<string, string | number> = {};
  try {
    for (const f of r.fields) {
      const names = f.localized ? LOCALES.map((l) => `${f.name}_${l}`) : [f.name];
      for (const col of names) {
        const raw = formData.get(col);
        if (f.type === "checkbox") values[col] = raw ? 1 : 0;
        else if (f.type === "number") values[col] = Number(raw) || 0;
        else if (f.type === "image") {
          const file = formData.get(col);
          if (formData.get(`${col}__remove`)) values[col] = "";
          else if (file instanceof File && file.size > 0) values[col] = await saveImage(file);
          else values[col] = String(formData.get(`${col}__current`) ?? "");
        } else if (f.type === "tags") {
          values[col] = String(raw ?? "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).join(",");
        } else values[col] = String(raw ?? "").replace(/\r\n/g, "\n").trim();
      }
      if (f.required) {
        const first = f.localized ? `${f.name}_az` : f.name;
        if (!String(values[first] ?? "").trim()) throw new Error(`“${f.label}” mütləqdir${f.localized ? " (AZ)" : ""}.`);
      }
      if (f.name === "slug") {
        const slug = String(values.slug);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Slug yalnız kiçik latın hərfləri, rəqəmlər və “-” ola bilər.");
        const clash = get<{ id: number }>(`SELECT id FROM ${r.table} WHERE slug = ? AND id != ?`, slug, id ?? 0);
        if (clash) throw new Error("Bu slug artıq istifadə olunur.");
      }
      if (f.type === "date" && values[f.name] && !/^\d{4}-\d{2}-\d{2}$/.test(String(values[f.name]))) throw new Error("Tarix formatı yanlışdır.");
      if (f.type === "url" && values[f.name] && !safeLink(values[f.name], { httpsOnly: f.httpsOnly })) throw new Error(LINK_ERROR(f.label, f.httpsOnly));
    }
  } catch (e) {
    back(editUrl, { error: e instanceof Error ? e.message : "Xəta baş verdi." });
  }

  const cols = columnsOf(r);
  pingIndexNow(pathsFor(key, typeof values.slug === "string" ? values.slug : undefined));
  if (id) {
    run(`UPDATE ${r.table} SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`, ...cols.map((c) => values[c]), id);
    back(editUrl, { saved: "1" });
  }
  const info = run(`INSERT INTO ${r.table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`, ...cols.map((c) => values[c]));
  back(`${base}/${info.lastInsertRowid}`, { saved: "1" });
}

export async function deleteResource(key: string, id: number) {
  await requireAdmin();
  const r = resources[key];
  if (!r) redirect("/admin");
  run(`DELETE FROM ${r.table} WHERE id = ?`, id);
  back(`/admin/${key}`, { deleted: "1" });
}

export async function togglePublished(key: string, id: number) {
  await requireAdmin();
  const r = resources[key];
  if (!r) redirect("/admin");
  run(`UPDATE ${r.table} SET published = 1 - published WHERE id = ?`, id);
  const row = r.fields.some((f) => f.name === "slug") ? get<{ slug: string }>(`SELECT slug FROM ${r.table} WHERE id = ?`, id) : undefined;
  pingIndexNow(pathsFor(key, row?.slug));
  redirect(`/admin/${key}`);
}

/* ---------- Submissions ---------- */
export async function markSubmission(id: number, read: boolean) {
  await requireAdmin();
  run("UPDATE submissions SET is_read = ? WHERE id = ?", read ? 1 : 0, id);
  redirect(read ? `/admin/submissions/${id}` : "/admin/submissions");
}

/** Called by <MarkRead> after an unread submission is opened (a page render itself never writes). */
export async function markSubmissionRead(id: number) {
  await requireAdmin();
  if (!Number.isSafeInteger(id) || id < 1) return;
  run("UPDATE submissions SET is_read = 1 WHERE id = ? AND is_read = 0", id);
}

export async function deleteSubmission(id: number) {
  await requireAdmin();
  const row = get<{ attachment: string }>("SELECT attachment FROM submissions WHERE id = ?", id);
  if (row?.attachment) {
    const file = path.join(PRIVATE_DIR, path.basename(row.attachment));
    fs.rmSync(file, { force: true });
  }
  run("DELETE FROM submissions WHERE id = ?", id);
  back("/admin/submissions", { deleted: "1" });
}

/* ---------- Settings ---------- */
export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const values = Object.fromEntries(SETTING_KEYS.map((k) => [k, String(formData.get(k) ?? "").trim().slice(0, 2000)]));
  for (const [k, label] of SETTING_LINKS) {
    if (values[k] && !safeLink(values[k])) back("/admin/settings", { error: LINK_ERROR(label) });
  }
  for (const k of SETTING_KEYS) {
    run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", k, values[k]);
  }
  back("/admin/settings", { saved: "1" });
}

/* ---------- Account ---------- */
export async function changePassword(formData: FormData) {
  const user = await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const row = get<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", user.id);
  if (!row || !(await verifyPassword(current, row.password_hash))) back("/admin/account", { error: "Cari şifrə yanlışdır." });
  if (next.length < 10) back("/admin/account", { error: "Yeni şifrə ən azı 10 simvol olmalıdır." });
  if (next !== confirm) back("/admin/account", { error: "Şifrələr uyğun gəlmir." });
  run("UPDATE users SET password_hash = ? WHERE id = ?", await hashPassword(next), user.id);
  await revokeUserSessions(user.id, true); // sign out every other device
  await audit("password_change", user, user.email, "own password changed, other sessions ended");
  back("/admin/account", { saved: "1" });
}

/* ---------- Admin accounts: owners only, with a fresh authenticator code (step-up) ---------- */
const ACCOUNT = "/admin/account";

/**
 * Re-verifies the acting owner right before an account-security change: their current
 * authenticator code (each code works once). 5 wrong codes per 15 minutes, then a pause.
 */
async function stepUp(me: AdminUser, formData: FormData) {
  if (hits(`stepup:${me.id}`, LOGIN_WINDOW) >= 5) back(ACCOUNT, { error: TOO_MANY });
  const u = get<TotpUser>("SELECT totp_secret, totp_last_step, backup_codes FROM users WHERE id = ?", me.id);
  const step = u ? verifyCode(u.totp_secret, String(formData.get("code") ?? "").slice(0, 20), u.totp_last_step) : null;
  if (step === null) {
    recordHit(`stepup:${me.id}`);
    await audit("step_up_failed", me, me.email, "wrong or reused authenticator code");
    back(ACCOUNT, { error: "Təsdiq kodu yanlışdır və ya artıq istifadə olunub. Autentifikator tətbiqindəki növbəti kodu daxil edin." });
  }
  run("UPDATE users SET totp_last_step = ? WHERE id = ?", step, me.id);
}

const ownerCount = () => get<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE role = 'owner'")?.n ?? 0;

export async function addUser(formData: FormData) {
  const me = await requireOwner();
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const role = formData.get("role") === "owner" ? "owner" : "editor";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) back(ACCOUNT, { error: "E-poçt yanlışdır." });
  if (password.length < 10) back(ACCOUNT, { error: "Şifrə ən azı 10 simvol olmalıdır." });
  if (get("SELECT id FROM users WHERE lower(email) = ?", email)) back(ACCOUNT, { error: "Bu istifadəçi artıq mövcuddur." });
  await stepUp(me, formData);
  run("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)", email, await hashPassword(password), role);
  await audit("user_add", me, email, `role ${role}`);
  back(ACCOUNT, { saved: "1" });
}

/** Role change, 2FA reset or removal of another admin (one form, one confirmation code). */
export async function manageUser(formData: FormData) {
  const me = await requireOwner();
  const id = Number(formData.get("user"));
  const op = String(formData.get("op") ?? "");
  const target = get<{ id: number; email: string; role: string; totp_enabled: number }>("SELECT id, email, role, totp_enabled FROM users WHERE id = ?", Number.isSafeInteger(id) ? id : 0);
  if (!target) back(ACCOUNT, { error: "İstifadəçi tapılmadı." });
  if (!["make_owner", "make_editor", "reset_2fa", "remove"].includes(op)) back(ACCOUNT, { error: "Əməliyyat seçin." });
  if (target.id === me.id) back(ACCOUNT, { error: "Öz hesabınıza bu əməliyyatı tətbiq edə bilməzsiniz. Başqa owner-dən xahiş edin." });
  const lastOwner = target.role === "owner" && ownerCount() <= 1;
  if (lastOwner && (op === "make_editor" || op === "remove")) back(ACCOUNT, { error: "Sonuncu owner-i silmək və ya editor etmək olmaz." });
  await stepUp(me, formData);
  if (op === "make_owner" || op === "make_editor") {
    const role = op === "make_owner" ? "owner" : "editor";
    run("UPDATE users SET role = ? WHERE id = ?", role, target.id);
    await audit("role_change", me, target.email, `${target.role} → ${role}`);
  } else if (op === "reset_2fa") {
    run("UPDATE users SET totp_secret = '', totp_enabled = 0, totp_last_step = 0, backup_codes = '[]' WHERE id = ?", target.id);
    await revokeUserSessions(target.id);
    await audit("2fa_reset", me, target.email, "sets up 2FA again at next login; sessions ended");
  } else {
    await revokeUserSessions(target.id);
    run("DELETE FROM users WHERE id = ?", target.id);
    await audit("user_remove", me, target.email, `was ${target.role}`);
  }
  back(ACCOUNT, { saved: "1" });
}

/* ---------- AI chats ---------- */
/** Called by <MarkRead> after an unread AI chat is opened. */
export async function markChatRead(id: number) {
  await requireAdmin();
  if (!Number.isSafeInteger(id) || id < 1) return;
  run("UPDATE assistant_chats SET is_read = 1 WHERE id = ? AND is_read = 0", id);
}

export async function deleteChat(id: number) {
  await requireAdmin();
  run("DELETE FROM assistant_chats WHERE id = ?", id);
  back("/admin/chats", { deleted: "1" });
}

/* ---------- Site texts (Saytın mətnləri) ---------- */
const TEXT_LOCALES = ["az", "en", "ru"] as const;
const clean = (x: unknown) => (typeof x === "string" ? x.replace(/\r\n/g, "\n").trim().slice(0, 4000) : "");

function upsertText(locale: string, path: string, value: unknown, def: unknown) {
  if (value === "" || JSON.stringify(value) === JSON.stringify(def)) run("DELETE FROM texts WHERE locale = ? AND path = ?", locale, path);
  else run("INSERT INTO texts (locale, path, value) VALUES (?, ?, ?) ON CONFLICT(locale, path) DO UPDATE SET value = excluded.value", locale, path, JSON.stringify(value));
}

export async function saveTexts(group: string, formData: FormData) {
  await requireAdmin();
  const { allFields } = await import("@/lib/admin/texts-schema");
  const { baseDictionaries } = await import("@/i18n/get-dictionary");
  const { getAt, bumpTextsRev } = await import("@/lib/texts");
  const fields = allFields(group);
  if (!fields.length) redirect("/admin/texts");
  for (const f of fields) {
    if (f.kind === "text") {
      for (const l of TEXT_LOCALES) {
        if (!formData.has(`t|${f.path}|${l}`)) continue;
        upsertText(l, f.path, clean(formData.get(`t|${f.path}|${l}`)), getAt(baseDictionaries[l], f.path));
      }
      continue;
    }
    const raw = formData.get(`l|${f.path}`);
    if (typeof raw !== "string") continue;
    let parsed: Record<string, unknown[]>;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }
    const az = Array.isArray(parsed.az) ? parsed.az.slice(0, 60) : [];
    // Empty EN/RU values fall back to AZ; shared fields (icon, severity) always come from AZ.
    const cell = (l: string, i: number, k: string, shared: boolean) => {
      const own = (parsed[l]?.[i] ?? {}) as Record<string, unknown>;
      const base = (az[i] ?? {}) as Record<string, unknown>;
      if (f.itemType === "string") return clean(parsed[l]?.[i]) || clean(az[i]);
      return shared ? clean(base[k]) : clean(own[k]) || clean(base[k]);
    };
    const keep = az.map((_, i) => f.fields.some((fd) => !fd.shared && cell("az", i, fd.key, false)));
    for (const l of TEXT_LOCALES) {
      const list = az
        .map((_, i) => {
          if (f.itemType === "string") return cell(l, i, "v", false);
          if (f.itemType === "tuple") return f.fields.map((fd) => cell(l, i, fd.key, fd.shared));
          return Object.fromEntries(f.fields.map((fd) => [fd.key, cell(l, i, fd.key, fd.shared)]));
        })
        .filter((_, i) => keep[i]);
      upsertText(l, f.path, list, getAt(baseDictionaries[l], f.path));
    }
  }
  bumpTextsRev();
  back(`/admin/texts/${group}`, { saved: "1" });
}

export async function resetTexts(group: string) {
  await requireAdmin();
  const { TEXT_GROUPS } = await import("@/lib/admin/texts-schema");
  const { bumpTextsRev } = await import("@/lib/texts");
  const g = TEXT_GROUPS.find((x) => x.key === group);
  if (!g) redirect("/admin/texts");
  for (const root of g.roots) run("DELETE FROM texts WHERE path = ? OR path LIKE ?", root, `${root}.%`);
  bumpTextsRev();
  back(`/admin/texts/${group}`, { reset: "1" });
}

/* ---------- Privacy policy ---------- */
export async function savePrivacy(formData: FormData) {
  await requireAdmin();
  const { setSetting } = await import("@/lib/site");
  const { privacy } = await import("@/content/privacy");
  for (const l of TEXT_LOCALES) {
    let v = String(formData.get(`privacy_${l}`) ?? "").replace(/\r\n/g, "\n").trim().slice(0, 60000);
    if (v === privacy[l].trim()) v = "";
    setSetting(`privacy_${l}`, v);
  }
  back("/admin/privacy", { saved: "1" });
}

/* ---------- SEO per page ---------- */
export async function saveSeo(formData: FormData) {
  await requireAdmin();
  const { SEO_PAGES, setSetting } = await import("@/lib/site");
  const out: Record<string, Record<string, string>> = {};
  for (const p of SEO_PAGES) {
    const entry: Record<string, string> = {};
    for (const l of TEXT_LOCALES) {
      for (const k of ["title", "description"]) {
        const v = String(formData.get(`${p.path || "/"}|${k}_${l}`) ?? "").replace(/\s+/g, " ").trim().slice(0, k === "title" ? 120 : 320);
        if (v) entry[`${k}_${l}`] = v;
      }
    }
    if (Object.keys(entry).length) out[p.path] = entry;
  }
  setSetting("seo", JSON.stringify(out));
  back("/admin/seo", { saved: "1" });
}

/* ---------- Brand assets ---------- */

async function saveSvg(file: File): Promise<string> {
  if (file.size > 1024 * 1024) throw new Error("SVG 1 MB-dan böyük olmamalıdır.");
  const text = sanitizeSvg(await file.text()); // throws with a message when the file is not acceptable
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.svg`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), text);
  return `/uploads/${name}`;
}

export async function saveBrand(formData: FormData) {
  await requireAdmin();
  const { BRAND_ASSETS, setSetting } = await import("@/lib/site");
  try {
    for (const [name, asset] of Object.entries(BRAND_ASSETS)) {
      if (formData.get(`${name}__reset`)) {
        setSetting(`brand_${name}`, "");
        continue;
      }
      const file = formData.get(name);
      if (!(file instanceof File) || file.size === 0) continue;
      const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
      if (isSvg && !asset.svg) throw new Error(`“${asset.label}”: SVG qəbul olunmur, PNG və ya JPG yükləyin.`);
      if (!asset.svg && !["image/png", "image/jpeg"].includes(file.type)) throw new Error(`“${asset.label}”: yalnız PNG və ya JPG.`);
      setSetting(`brand_${name}`, isSvg ? await saveSvg(file) : await saveImage(file));
    }
  } catch (e) {
    back("/admin/brand", { error: e instanceof Error ? e.message : "Xəta baş verdi." });
  }
  setSetting("brand_rev", String(Date.now()));
  back("/admin/brand", { saved: "1" });
}

/* ---------- Top menu ---------- */
export async function saveMenu(formData: FormData) {
  await requireAdmin();
  const { setSetting } = await import("@/lib/site");
  const { MENU_PAGES } = await import("@/lib/menu");
  let keys: string[] = [];
  try {
    const v = JSON.parse(String(formData.get("menu") ?? "[]"));
    if (Array.isArray(v)) keys = [...new Set(v.filter((k) => MENU_PAGES.some((p) => p.key === k)))];
  } catch {
    /* ignore */
  }
  if (!keys.length) back("/admin/menu", { error: "Ən azı bir səhifə seçin." });
  setSetting("menu_top", JSON.stringify(keys));
  back("/admin/menu", { saved: "1" });
}
