import "server-only";
import { headers } from "next/headers";
import { all, run } from "./db";
import { clientIp } from "./security";

/** Account-security events recorded in admin_audit (shown to owners in Hesab və istifadəçilər). */
export type AuditAction =
  | "login" | "login_failed" | "login_locked" | "2fa_failed" | "2fa_setup" | "logout"
  | "password_change" | "backup_codes" | "user_add" | "user_remove" | "2fa_reset" | "role_change" | "step_up_failed";

export async function audit(action: AuditAction, actor: { id: number; email: string } | null, target = "", detail = "") {
  let ip = "";
  try {
    ip = clientIp(await headers());
  } catch {
    /* outside a request */
  }
  run(
    "INSERT INTO admin_audit (actor_id, actor_email, action, target, detail, ip) VALUES (?, ?, ?, ?, ?, ?)",
    actor?.id ?? null, (actor?.email ?? "").slice(0, 200), action, target.slice(0, 200), detail.slice(0, 300), ip,
  );
}

export type AuditRow = { id: number; ts: string; actor_email: string; action: AuditAction; target: string; detail: string; ip: string };
export const recentAudit = (limit = 100) => all<AuditRow>("SELECT id, ts, actor_email, action, target, detail, ip FROM admin_audit ORDER BY id DESC LIMIT ?", limit);
