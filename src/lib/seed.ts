import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { certificates, clients, partners } from "@/content/logos";
import { products } from "@/content/services";
import { seedNews } from "./seed-news";
import { cves, cveImpacts } from "@/content/research";
import { mediaRadarNews, mediaRadarProduct } from "./seed-mediaradar";
import { evgaCves, evgaNews, evgaProduct } from "./seed-evga-cves";
import { icltgNews } from "./seed-icltg";
import { newLogoNews } from "./seed-logo";
import { FAQ_SEED_VERSION, FAQ_V2_FROM, seedFaq } from "./seed-faq";
import { seedServices } from "./seed-services";
import { hashPasswordSync } from "./password";

// Technology domains each vendor is associated with (product slugs). Editable in admin.
const partnerTags: Record<string, string> = {
  Brandefense: "ti", "Check Point": "ngfw", Cisco: "ngfw", CrowdStrike: "edr,xdr,ti", CyberArk: "pam",
  Elastic: "siem", F5: "waf", Forcepoint: "dlp", Fortinet: "ngfw,edr", "Fudo Security": "pam", Imperva: "waf",
  Invicti: "dast", Krontech: "pam", LogScale: "siem", "Palo Alto Networks": "ngfw,xdr,soar", Rapid7: "dast,siem",
  Roksit: "dns", Snyk: "sast", Splunk: "siem,soar", Synopsys: "sast,dast", "Vectra AI": "xdr", Wallarm: "waf",
};

const clientSectors: Record<string, string> = {
  "A2Z Technologies": "technology", "AFB Bank": "finance", AKTA: "nonprofit", Azerconnect: "telecom", AZnet: "telecom",
  "İcbari Tibbi Sığorta üzrə Dövlət Agentliyi": "government",
  "İqtisadiyyat Nazirliyi — İnformasiya Texnologiyaları və Məlumat İdarəetmə Mərkəzi": "government",
  "Kapital Bank": "finance", "MİDA": "government", "Norm Sement": "industry", "Respublika Diaqnostika Mərkəzi": "health",
};

const productBodies: Record<string, { az: string; en: string; ru: string }> = {
  sast: {
    az: "SAST vasitəsilə proqramı işə salmadan onun mənbə kodunu təhlil etmək və zəiflikləri hazırlanma mərhələsində tapmaq mümkündür. CI/CD prosesinə inteqrasiya olunaraq tərtibatçılara düzəlişləri erkən etməyə imkan verir.",
    en: "Static application security testing finds vulnerabilities in code without running it, during development. Integrated into CI/CD, it lets developers fix issues early, when they are cheapest to fix.",
    ru: "Статический анализ безопасности приложений находит уязвимости в коде без его запуска, ещё на этапе разработки. Интеграция в CI/CD позволяет исправлять проблемы на ранней стадии.",
  },
  dast: {
    az: "Dinamik sınaq işlək tətbiqi kənardan, hücumçunun baxış bucağından yoxlayır; sazlama və autentifikasiya ilə bağlı qüsurları, eləcə də inyeksiya tipli zəiflikləri üzə çıxara bilər.",
    en: "Dynamic testing examines a running application from the outside, the way an attacker would, revealing configuration, authentication and injection flaws.",
    ru: "Динамическое тестирование проверяет работающее приложение снаружи, глазами атакующего, выявляя ошибки конфигурации, аутентификации и инъекции.",
  },
  waf: {
    az: "Veb tətbiqlər üçün təhlükəsizlik divarı (WAF) veb-saytları və API-ləri SQL injection, XSS, bot hücumları və DDoS kimi təhdidlərdən qoruyur.",
    en: "A web application firewall protects websites and APIs from threats such as SQL injection, XSS, bot attacks and DDoS.",
    ru: "Межсетевой экран для веб-приложений защищает сайты и API от SQL-инъекций, XSS, бот-атак и DDoS.",
  },
  edr: {
    az: "EDR son nöqtələrdə (kompüter və serverlərdə) şübhəli fəaliyyəti real vaxtda aşkarlayır, hücumu dayandırır və araşdırma üçün məlumat toplayır.",
    en: "EDR detects suspicious activity on endpoints (workstations and servers) in real time, stops attacks and collects data for investigation.",
    ru: "EDR в реальном времени выявляет подозрительную активность на конечных точках, останавливает атаки и собирает данные для расследования.",
  },
  xdr: {
    az: "XDR son nöqtə, şəbəkə, bulud və e-poçt məlumatlarını birləşdirərək hücumları vahid platformada aşkarlamağa və onlara cavab verməyə imkan verir.",
    en: "XDR combines endpoint, network, cloud and email telemetry so attacks can be detected and answered from one platform.",
    ru: "XDR объединяет телеметрию конечных точек, сети, облака и почты для обнаружения атак и реагирования на одной платформе.",
  },
  ngfw: {
    az: "Yeni nəsil şəbəkə təhlükəsizlik divarı (NGFW) tətbiq səviyyəsində nəzarət, müdaxilənin qarşısının alınması (IPS) və təhdid kəşfiyyatı ilə şəbəkə trafikini qoruyur.",
    en: "A next-generation firewall protects network traffic with application-level control, intrusion prevention (IPS) and threat intelligence.",
    ru: "Межсетевой экран нового поколения защищает трафик с помощью контроля приложений, предотвращения вторжений (IPS) и разведданных об угрозах.",
  },
  dns: {
    az: "DNS mühafizəsi sorğuların emalı zamanı zərərli domenlərə müraciətləri bloklayır, fişinq və zərərli proqram əlaqələrinin qarşısını alır.",
    en: "DNS security blocks requests to malicious domains at the name-resolution stage, cutting off phishing and malware connections.",
    ru: "DNS-защита блокирует обращения к вредоносным доменам на этапе разрешения имён, пресекая фишинг и связь вредоносного ПО.",
  },
  pam: {
    az: "PAM imtiyazlı hesablara girişi idarə edir, sessiyaları qeydə alır və parolları qoruyur. Beləliklə, mühüm sistemlərə girişə nəzarət güclənir.",
    en: "PAM manages access to privileged accounts, records sessions and vaults credentials, keeping control over your most critical systems.",
    ru: "PAM управляет доступом к привилегированным учётным записям, записывает сессии и хранит пароли, обеспечивая контроль над критичными системами.",
  },
  dlp: {
    az: "DLP elektron poçt, veb-saytlar, USB yaddaş qurğuları və bulud xidmətləri vasitəsilə həssas məlumatların təşkilatdan kənara sızmasının qarşısını almağa kömək edir.",
    en: "DLP prevents sensitive data from leaving the organisation through email, web, USB and cloud channels.",
    ru: "DLP предотвращает утечку конфиденциальных данных через почту, веб, USB и облачные каналы.",
  },
  siem: {
    az: "SIEM müxtəlif sistemlərin hadisə qeydlərini toplayır, hadisələr arasındakı əlaqələri təhlil edir və təhlükəsizlik insidentlərini real vaxtda aşkarlayır. SOC-un əsas alətidir.",
    en: "SIEM collects and correlates logs from all systems and detects security events in real time. It is the core tool of a SOC.",
    ru: "SIEM собирает и коррелирует логи всех систем и выявляет события безопасности в реальном времени. Это основной инструмент SOC.",
  },
  soar: {
    az: "SOAR əvvəlcədən hazırlanmış ssenarilər üzrə təkrarlanan əməliyyatları avtomatlaşdırır və insidentlərə cavab müddətini qısaldır.",
    en: "SOAR automates repetitive security operations with playbooks and shortens incident response time.",
    ru: "SOAR автоматизирует рутинные операции безопасности с помощью плейбуков и сокращает время реагирования.",
  },
  ti: {
    az: "Təhdid kəşfiyyatı aktual hücum göstəricilərini və hücumçu taktikalarını təqdim edir. Kibertəhdidlər barədə məlumatların təhlili riskləri erkən müəyyən etməyə və qabaqlayıcı tədbirlər görməyə kömək edir.",
    en: "Threat intelligence delivers current indicators of compromise and attacker tactics so your defense can be proactive.",
    ru: "Разведка угроз предоставляет актуальные индикаторы компрометации и тактики атакующих для проактивной защиты.",
  },
};

export function seedIfEmpty(db: DatabaseSync) {
  const count = (db.prepare("SELECT COUNT(*) AS n FROM services").get() as { n: number }).n;
  if (count > 0) return;

  db.exec("BEGIN");
  try {
    const s = db.prepare(`INSERT INTO services (slug, phase, icon, sort, title_az, title_en, title_ru, short_az, short_en, short_ru,
      body_az, body_en, body_ru, features_az, features_en, features_ru) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    seedServices.forEach((v, i) =>
      s.run(v.slug, v.phase, v.icon, i, v.title.az, v.title.en, v.title.ru, v.short.az, v.short.en, v.short.ru,
        v.body.az, v.body.en, v.body.ru, v.features.az, v.features.en, v.features.ru),
    );

    const p = db.prepare(`INSERT INTO products (slug, name, full_name, grp, sort, desc_az, desc_en, desc_ru, body_az, body_en, body_ru)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
    products.forEach((v, i) => {
      const b = productBodies[v.slug];
      p.run(v.slug, v.name, v.full, v.group, i, v.desc.az, v.desc.en, v.desc.ru, b.az, b.en, b.ru);
    });

    const light = (src: string) => src.replace(/\.png$/, "-light.png");
    const pa = db.prepare("INSERT INTO partners (name, logo, logo_dark, tags, sort) VALUES (?,?,?,?,?)");
    partners.forEach((v, i) => pa.run(v.name, light(v.src), v.src, partnerTags[v.name] ?? "", i));

    const cl = db.prepare("INSERT INTO clients (name, logo, logo_dark, sector, sort) VALUES (?,?,?,?,?)");
    clients.forEach((v, i) => cl.run(v.name, light(v.src), v.src, clientSectors[v.name] ?? "other", i));

    const ce = db.prepare("INSERT INTO certificates (name, logo, logo_dark, kind, issuer, sort) VALUES (?,?,?,?,?,?)");
    certificates.forEach((v, i) => {
      const company = v.name.startsWith("ISO");
      const name = v.name.replace(" (Intertek)", "");
      ce.run(name, light(v.src), v.src, company ? "company" : "team", company ? "Intertek" : "", company ? i - 100 : i);
    });

    const n = db.prepare(`INSERT INTO news (slug, date, image, title_az, title_en, title_ru, body_az) VALUES (?,?,?,?,?,?,?)`);
    seedNews.forEach((v) => n.run(v.slug, v.date, v.image, v.title.az, v.title.en, v.title.ru, v.body_az));

    const st = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
    const settings: Record<string, string> = {
      phone: "+994 12 526 33 33",
      email: "info@cyberpoint.az",
      hours: "24/7",
      address_az: "Bakı şəhəri, Nizami rayonu, Heydər Əliyev prospekti 189 B",
      address_en: "189B Heydar Aliyev Ave, Nizami district, Baku, Azerbaijan",
      address_ru: "г. Баку, Низаминский район, проспект Гейдара Алиева 189 B",
      map_url: "https://www.google.com/maps/search/?api=1&query=Heyd%C9%99r+%C6%8Fliyev+prospekti+189B+Bak%C4%B1",
      linkedin: "https://www.linkedin.com/company/cyberpoint-az",
      facebook: "https://www.facebook.com/cyberpoint.az",
      instagram: "https://instagram.com/cyberpoint.az",
      x: "https://twitter.com/cyberpointaz",
    };
    for (const [k, v] of Object.entries(settings)) st.run(k, v);

    // First admin user
    const email = process.env.ADMIN_EMAIL ?? "admin@cyberpoint.az";
    let password = process.env.ADMIN_PASSWORD;
    if (!password) {
      password = crypto.randomBytes(9).toString("base64url");
      const dir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
      fs.writeFileSync(path.join(dir, "initial-admin.txt"), `email: ${email}\npassword: ${password}\n\nChange it after first login and delete this file.\n`, { mode: 0o600 });
      console.warn(`[cyberpoint] Created admin ${email}. Password written to ${dir}/initial-admin.txt`);
    }
    db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(email, hashPasswordSync(password));

    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Seeds the FAQ separately so existing databases get it too. */
export function seedFaqIfEmpty(db: DatabaseSync) {
  const n = (db.prepare("SELECT COUNT(*) AS n FROM faqs").get() as { n: number }).n;
  const ver = (db.prepare("SELECT value FROM settings WHERE key = 'faq_seed_version'").get() as { value: string } | undefined)?.value;
  if (n > 0 && ver === FAQ_SEED_VERSION) return;
  const st = db.prepare(`INSERT INTO faqs (service_slug, sort, home, question_az, question_en, question_ru, answer_az, answer_en, answer_ru)
    VALUES (?,?,?,?,?,?,?,?,?)`);
  const exists = db.prepare("SELECT 1 FROM faqs WHERE question_az = ?");
  const homeIdx = new Set([0, 1, 2, 3, 8, 11]);
  seedFaq.forEach((f, i) => {
    // Empty DB: insert everything. Existing DB: only entries added since its seed version (once, never re-adding deleted ones later).
    if (n > 0 && (i < FAQ_V2_FROM || exists.get(f.q.az))) return;
    st.run(f.service ?? "", i, homeIdx.has(i) ? 1 : 0, f.q.az, f.q.en, f.q.ru, f.a.az, f.a.en, f.a.ru);
  });
  db.prepare("INSERT INTO settings (key, value) VALUES ('faq_seed_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(FAQ_SEED_VERSION);
}

/** CVE rows are seeded once (a settings flag), so deleting them all in the admin is respected. */
export function seedCvesOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'cves_seeded'").get()) return;
  if ((db.prepare("SELECT COUNT(*) AS n FROM cves").get() as { n: number }).n === 0) {
    const st = db.prepare("INSERT INTO cves (sort, cve_id, product, driver, impact_az, impact_en, impact_ru) VALUES (?,?,?,?,?,?,?)");
    cves.forEach((c, i) => st.run(i, c.id, c.product, c.driver, cveImpacts.az[i] ?? "", cveImpacts.en[i] ?? "", cveImpacts.ru[i] ?? ""));
  }
  db.prepare("INSERT INTO settings (key, value) VALUES ('cves_seeded', '1') ON CONFLICT(key) DO NOTHING").run();
}

/**
 * Makes sure the admin named in ADMIN_EMAIL / ADMIN_PASSWORD exists (also on an existing database).
 * Only creates a missing account; never changes the password of an existing one, so a password
 * changed in the admin panel stays valid. The new admin sets up two-factor login at first login.
 */
export function ensureEnvAdmin(db: DatabaseSync) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 10) return;
  if (db.prepare("SELECT 1 FROM users WHERE lower(email) = ?").get(email)) return;
  db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(email, hashPasswordSync(password));
  console.warn(`[cyberpoint] Created admin ${email} from ADMIN_EMAIL`);
}

/**
 * MEDIA RADAR (R&D product) and its launch article: added once, also to existing databases.
 * A settings flag records it, so deleting either in the admin is respected.
 */
export function seedMediaRadarOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'seed_mediaradar'").get()) return;
  const p = mediaRadarProduct;
  if (!db.prepare("SELECT 1 FROM own_products WHERE name = ?").get(p.name)) {
    db.prepare(
      `INSERT INTO own_products (sort, published, is_new, name, url, logo, logo_dark, tagline_az, tagline_en, tagline_ru,
        description_az, description_en, description_ru, features_az, features_en, features_ru, app_ios, app_android)
       VALUES (0, 1, 1, ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(p.name, p.url, p.logo, p.logo_dark, p.tagline.az, p.tagline.en, p.tagline.ru, p.description.az, p.description.en, p.description.ru,
      p.features.az, p.features.en, p.features.ru, p.app_ios, p.app_android);
  }
  const n = mediaRadarNews;
  if (!db.prepare("SELECT 1 FROM news WHERE slug = ?").get(n.slug)) {
    db.prepare("INSERT INTO news (slug, date, image, title_az, title_en, title_ru, body_az, body_en, body_ru) VALUES (?,?,?,?,?,?,?,?,?)")
      .run(n.slug, n.date, n.image, n.title.az, n.title.en, n.title.ru, n.body.az, n.body.en, n.body.ru);
  }
  db.prepare("INSERT INTO settings (key, value) VALUES ('seed_mediaradar', '1') ON CONFLICT(key) DO NOTHING").run();
}

/**
 * The MEDIA RADAR press release was rewritten (December 2026): replace the title and text of the
 * existing article once, in all three languages, and point the product card to https://mediaradar.io/.
 * Later edits in the admin are kept.
 */
export function updateMediaRadarPressOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'mediaradar_press_v4'").get()) return;
  const n = mediaRadarNews;
  db.prepare("UPDATE news SET title_az = ?, title_en = ?, title_ru = ?, body_az = ?, body_en = ?, body_ru = ? WHERE slug = ?")
    .run(n.title.az, n.title.en, n.title.ru, n.body.az, n.body.en, n.body.ru, n.slug);
  // the product moved from new.mediaradar.io to mediaradar.io
  db.prepare("UPDATE own_products SET url = ? WHERE url = 'https://new.mediaradar.io/'").run(mediaRadarProduct.url);
  db.prepare("INSERT INTO settings (key, value) VALUES ('mediaradar_press_v4', '1') ON CONFLICT(key) DO NOTHING").run();
}

/**
 * 6 new CVEs (EVGA Precision X1, December 2026): the article (marked as R&D news) and the six rows of the
 * R&D CVE table, newest first. Added once, also to existing databases; deleting them in the admin is respected.
 */
export function seedEvgaCvesOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'seed_6_new_cves'").get()) return;
  const n = evgaNews;
  if (!db.prepare("SELECT 1 FROM news WHERE slug = ?").get(n.slug)) {
    db.prepare("INSERT INTO news (slug, date, image, rnd, title_az, title_en, title_ru, body_az, body_en, body_ru) VALUES (?,?,?,1,?,?,?,?,?,?)")
      .run(n.slug, n.date, n.image, n.title.az, n.title.en, n.title.ru, n.body.az, n.body.en, n.body.ru);
  }
  const fresh = evgaCves.filter((c) => !db.prepare("SELECT 1 FROM cves WHERE cve_id = ?").get(c.id));
  if (fresh.length) {
    db.prepare("UPDATE cves SET sort = sort + ?").run(fresh.length); // keep the newest CVEs at the top of the table
    const st = db.prepare("INSERT INTO cves (sort, cve_id, product, driver, impact_az, impact_en, impact_ru) VALUES (?,?,?,?,?,?,?)");
    fresh.forEach((c, i) =>
      st.run(i, c.id, evgaProduct.product, evgaProduct.driver, `CVSS ${c.cvss} — ${c.impact.az}`, `CVSS ${c.cvss} — ${c.impact.en}`, `CVSS ${c.cvss} — ${c.impact.ru}`));
  }
  db.prepare("INSERT INTO settings (key, value) VALUES ('seed_6_new_cves', '1') ON CONFLICT(key) DO NOTHING").run();
}

/** The R&D page used to show a fixed list of articles; mark those (and the MEDIA RADAR launch) once as R&D news. */
/**
 * ICLTG 2026 (Tashkent, 16 December 2026): the plenary lecture article with its photo gallery.
 * Added once, also to existing databases; deleting it in the admin is respected.
 */
export function seedIcltgNewsOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'seed_icltg_2026'").get()) return;
  const n = icltgNews;
  if (!db.prepare("SELECT 1 FROM news WHERE slug = ?").get(n.slug)) {
    db.prepare("INSERT INTO news (slug, date, image, title_az, title_en, title_ru, body_az, body_en, body_ru) VALUES (?,?,?,?,?,?,?,?,?)")
      .run(n.slug, n.date, n.image, n.title.az, n.title.en, n.title.ru, n.body.az, n.body.en, n.body.ru);
  }
  db.prepare("INSERT INTO settings (key, value) VALUES ('seed_icltg_2026', '1') ON CONFLICT(key) DO NOTHING").run();
}

export function seedNewLogoNewsOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'seed_new_logo_2026'").get()) return;
  const n = newLogoNews;
  if (!db.prepare("SELECT 1 FROM news WHERE slug = ?").get(n.slug)) {
    db.prepare("INSERT INTO news (slug, date, image, title_az, title_en, title_ru, body_az, body_en, body_ru) VALUES (?,?,?,?,?,?,?,?,?)")
      .run(n.slug, n.date, n.image, n.title.az, n.title.en, n.title.ru, n.body.az, n.body.en, n.body.ru);
  }
  db.prepare("INSERT INTO settings (key, value) VALUES ('seed_new_logo_2026', '1') ON CONFLICT(key) DO NOTHING").run();
}

export function initRndNewsOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'news_rnd_init'").get()) return;
  db.prepare("UPDATE news SET rnd = 1 WHERE slug IN ('3-new-cves', 'rnd-center', 'mediaradar')").run();
  db.prepare("INSERT INTO settings (key, value) VALUES ('news_rnd_init', '1') ON CONFLICT(key) DO NOTHING").run();
}

/**
 * Role tiers: there is always at least one owner. On the first start after roles were introduced
 * (and whenever no owner is left), the ADMIN_EMAIL account becomes owner, otherwise the oldest one.
 * Every other existing admin stays an editor until an owner changes it.
 */
export function ensureOwner(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM users WHERE role = 'owner'").get()) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const pick = (email && (db.prepare("SELECT id FROM users WHERE lower(email) = ?").get(email) as { id: number } | undefined)) ||
    (db.prepare("SELECT id FROM users ORDER BY id LIMIT 1").get() as { id: number } | undefined);
  if (!pick) return;
  db.prepare("UPDATE users SET role = 'owner' WHERE id = ?").run(pick.id);
  db.prepare("INSERT INTO admin_audit (actor_email, action, target, detail) SELECT 'system', 'role_change', email, 'owner (no owner existed)' FROM users WHERE id = ?").run(pick.id);
}

export { applyAzEditsOnce, applyAzEditsV2Once, applyForensicsRenameOnce, applyAboutLedeOnce, applyVisionOnce, removeSocPanelTextsOnce, renameAssistantOnce } from "./seed-az-edits";
