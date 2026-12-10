import ConfirmButton from "@/components/admin/ConfirmButton";
import { requireAdmin, takeSessionData } from "@/lib/auth";
import { all } from "@/lib/db";
import { addUser, changePassword, manageUser, regenerateBackupCodes } from "../../actions";
import { recentAudit } from "@/lib/audit";
import { firstParam, type SearchParams } from "@/lib/params";

const AUDIT_LABEL: Record<string, string> = {
  login: "Giriş", login_failed: "Uğursuz giriş", login_locked: "Giriş bloklandı", "2fa_failed": "Yanlış 2FA kodu", "2fa_setup": "2FA quraşdırıldı",
  logout: "Çıxış", password_change: "Şifrə dəyişdi", backup_codes: "Yeni ehtiyat kodları", user_add: "İstifadəçi əlavə edildi",
  user_remove: "İstifadəçi silindi", "2fa_reset": "2FA sıfırlandı", role_change: "Rol dəyişdi", step_up_failed: "Yanlış təsdiq kodu",
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const saved = firstParam(sp.saved);
  const error = firstParam(sp.error);
  const codes = firstParam(sp.codes);
  const backup = firstParam(sp.backup);
  const users = all<{ id: number; email: string; role: string; created_at: string; totp_enabled: number; backup_codes: string }>("SELECT id, email, role, created_at, totp_enabled, backup_codes FROM users ORDER BY id");
  const owner = me.role === "owner";
  const log = owner ? recentAudit(100) : [];
  const left = (u: { backup_codes: string }) => {
    try {
      return (JSON.parse(u.backup_codes) as unknown[]).length;
    } catch {
      return 0;
    }
  };
  const myLeft = left(users.find((u) => u.id === me.id) ?? { backup_codes: "[]" });
  let newCodes: string[] = [];
  if (codes) {
    try {
      newCodes = (JSON.parse((await takeSessionData()) || "{}").backupCodes as string[]) ?? [];
    } catch {
      newCodes = [];
    }
  }
  return (
    <>
      <div className="head">
        <div>
          <h1>Hesab və istifadəçilər</h1>
          <p>
            {me.email} · rol: <b>{owner ? "owner" : "editor"}</b>
            {owner ? " (adminləri idarə edir)" : " (məzmunu idarə edir)"}
          </p>
        </div>
      </div>
      {saved && <p className="alert alert-ok">Yadda saxlanıldı.</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {backup && (
        <p className="alert alert-warn">
          Ehtiyat kodu ilə daxil oldunuz. Qalan ehtiyat kodları: {backup}. Telefonunuz itibsə, başqa admindən iki faktorlu girişinizi sıfırlamağı xahiş edin və ya aşağıda yeni kodlar yaradın.
        </p>
      )}
      <div className="card form" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 18 }}>İki faktorlu giriş</h2>
        <p style={{ margin: 0 }}>
          Status: <span className="tfa-on">Aktiv</span> · autentifikator tətbiqi · qalan ehtiyat kodları: <b>{myLeft}</b> / 10
        </p>
        {newCodes.length > 0 ? (
          <>
            <p className="alert alert-ok" style={{ margin: 0 }}>Yeni ehtiyat kodları yaradıldı. Köhnə kodlar artıq işləmir. Bu kodlar yalnız indi göstərilir:</p>
            <ol className="backup-codes">
              {newCodes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
          </>
        ) : (
          <form action={regenerateBackupCodes} className="actions">
            <ConfirmButton message="Yeni ehtiyat kodları yaradılsın? Köhnə kodlar dərhal etibarsız olacaq." className="abtn abtn-sm">
              Yeni ehtiyat kodları yarat
            </ConfirmButton>
            <small style={{ color: "var(--ink-3)" }}>Köhnə kodları itirmisinizsə və ya azalıbsa istifadə edin.</small>
          </form>
        )}
      </div>
      <div className="grid2" style={{ alignItems: "start" }}>
        <form action={changePassword} className="form card">
          <h2 style={{ fontSize: 18 }}>Şifrəni dəyiş</h2>
          <label className="field"><span>Cari şifrə</span><input type="password" name="current" autoComplete="current-password" required /></label>
          <label className="field"><span>Yeni şifrə</span><input type="password" name="next" autoComplete="new-password" minLength={10} required /><small>Ən azı 10 simvol.</small></label>
          <label className="field"><span>Yeni şifrə (təkrar)</span><input type="password" name="confirm" autoComplete="new-password" required /></label>
          <div className="actions"><button type="submit" className="abtn abtn-primary">Dəyiş</button></div>
        </form>
        <div className="card form">
          <h2 style={{ fontSize: 18 }}>İstifadəçilər</h2>
          <table>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    {u.email}
                    {u.id === me.id ? " (siz)" : ""}
                    <br />
                    <small className={u.totp_enabled ? "tfa-on" : "tfa-off"}>{u.totp_enabled ? `2FA aktiv · ${left(u)} ehtiyat kodu` : "2FA növbəti girişdə quraşdırılacaq"}</small>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <span className={u.role === "owner" ? "role-badge role-owner" : "role-badge"}>{u.role === "owner" ? "owner" : "editor"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {owner ? (
            <>
              <form action={manageUser} className="form">
                <h3 style={{ fontSize: 15, margin: "8px 0 0" }}>İstifadəçini idarə et</h3>
                <label className="field">
                  <span>İstifadəçi</span>
                  <select name="user" required defaultValue="">
                    <option value="" disabled>Seçin…</option>
                    {users.filter((u) => u.id !== me.id).map((u) => (
                      <option key={u.id} value={u.id}>{u.email} ({u.role === "owner" ? "owner" : "editor"})</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Əməliyyat</span>
                  <select name="op" required defaultValue="">
                    <option value="" disabled>Seçin…</option>
                    <option value="make_owner">Owner et (adminləri idarə edə bilər)</option>
                    <option value="make_editor">Editor et (yalnız məzmun)</option>
                    <option value="reset_2fa">2FA sıfırla (telefonunu itirib)</option>
                    <option value="remove">Hesabı sil</option>
                  </select>
                </label>
                <label className="field">
                  <span>Təsdiq kodu</span>
                  <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required placeholder="123456" />
                  <small>Öz autentifikator tətbiqinizdəki 6 rəqəmli kod.</small>
                </label>
                <div className="actions">
                  <ConfirmButton message="Seçilmiş əməliyyat icra olunsun?" className="abtn">İcra et</ConfirmButton>
                </div>
              </form>
              <form action={addUser} className="form">
                <h3 style={{ fontSize: 15, margin: "8px 0 0" }}>Yeni istifadəçi</h3>
                <label className="field"><span>E-poçt</span><input type="email" name="email" required /></label>
                <label className="field"><span>Şifrə</span><input type="password" name="password" minLength={10} autoComplete="new-password" required /></label>
                <label className="field">
                  <span>Rol</span>
                  <select name="role" defaultValue="editor">
                    <option value="editor">Editor (yalnız məzmun)</option>
                    <option value="owner">Owner (adminləri də idarə edir)</option>
                  </select>
                </label>
                <label className="field">
                  <span>Təsdiq kodu</span>
                  <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required placeholder="123456" />
                  <small>Öz autentifikator tətbiqinizdəki 6 rəqəmli kod.</small>
                </label>
                <div className="actions"><button type="submit" className="abtn">+ Əlavə et</button></div>
              </form>
            </>
          ) : (
            <p style={{ margin: 0, color: "var(--ink-3)" }}>İstifadəçiləri yalnız “owner” rolu olan admin əlavə edə, silə və ya 2FA-nı sıfırlaya bilər.</p>
          )}
        </div>
      </div>
      {owner && (
        <div className="card" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 18 }}>Təhlükəsizlik jurnalı</h2>
          <p style={{ marginTop: 0, color: "var(--ink-3)" }}>Girişlər və hesab dəyişiklikləri: kim, nə vaxt, kimə, hansı IP-dən. Son 100 qeyd.</p>
          <div style={{ overflowX: "auto" }}>
            <table className="audit">
              <thead>
                <tr><th>Vaxt (UTC)</th><th>Kim</th><th>Əməliyyat</th><th>Kimə</th><th>Ətraflı</th><th>IP</th></tr>
              </thead>
              <tbody>
                {log.map((r) => (
                  <tr key={r.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{r.ts}</td>
                    <td>{r.actor_email || "—"}</td>
                    <td><span className={`audit-act audit-${r.action}`}>{AUDIT_LABEL[r.action] ?? r.action}</span></td>
                    <td>{r.target}</td>
                    <td>{r.detail}</td>
                    <td><code>{r.ip}</code></td>
                  </tr>
                ))}
                {!log.length && <tr><td colSpan={6}>Hələ qeyd yoxdur.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
