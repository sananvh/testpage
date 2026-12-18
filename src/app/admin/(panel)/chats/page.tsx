import Link from "next/link";
import { redirect } from "next/navigation";
import { all, get } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { firstParam, type SearchParams } from "@/lib/params";
import { chatRef } from "@/lib/assistant/session";

type Row = { id: number; session_id: string; locale: string; transcript: string; turns: number; mode: string; consultation: number; is_read: number; updated_at: string };

export default async function ChatsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const sp = await searchParams;
  const ref = firstParam(sp.ref, 32);
  const deleted = firstParam(sp.deleted);
  if (/^[0-9a-f]{16}$/.test(ref)) {
    // link from a consultation email: a hash of the session id, never the id itself
    const hit = all<{ id: number; session_id: string }>("SELECT id, session_id FROM assistant_chats ORDER BY id DESC").find((c) => chatRef(c.session_id) === ref);
    if (hit) redirect(`/admin/chats/${hit.id}`);
  }
  const rows = all<Row>("SELECT * FROM assistant_chats ORDER BY updated_at DESC LIMIT 300");
  const ai = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
  let status: { ok: boolean; at: string; model: string; error: string } | null = null;
  try {
    const v = get<{ value: string }>("SELECT value FROM settings WHERE key = 'assistant_ai_status'")?.value;
    status = v ? JSON.parse(v) : null;
  } catch {
    status = null;
  }
  const when = (iso: string) => new Date(iso).toLocaleString("az-AZ", { timeZone: "Asia/Baku" });
  return (
    <>
      <div className="head">
        <div>
          <h1>AI söhbətlər</h1>
          <p>Saytdakı AI köməkçi ilə ziyarətçilərin söhbətləri</p>
        </div>
      </div>
      {!ai && (
        <p className="alert alert-warn">
          ANTHROPIC_API_KEY qurulmayıb: köməkçi sadə rejimdə işləyir (səhifə keçidləri və hazır cavablar). Tam AI cavabları üçün serverdə açarı əlavə edin.
        </p>
      )}
      {ai && status?.ok && (
        <p className="alert alert-ok">
          Tam AI rejimi işləyir ({status.model}). Son uğurlu AI cavabı: {when(status.at)}.
        </p>
      )}
      {ai && status && !status.ok && (
        <p className="alert alert-warn">
          Son AI sorğusu alınmadı ({when(status.at)}, model {status.model}), köməkçi sadə rejimdə cavab verdi. Xəta: {status.error || "naməlum"}.
          Açarı, Anthropic hesabındakı krediti və modelin adını yoxlayın.
        </p>
      )}
      {ai && !status && <p className="alert">ANTHROPIC_API_KEY qurulub. AI rejiminin vəziyyəti ilk sualdan sonra burada görünəcək.</p>}
      {deleted && <p className="alert alert-ok">Silindi.</p>}
      <div className="card table-wrap" style={{ padding: 0 }}>
        {rows.length === 0 ? (
          <p style={{ padding: 22, color: "var(--ink-3)" }}>Hələ söhbət yoxdur.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>İlk sual</th>
                <th>Sual sayı</th>
                <th>Dil</th>
                <th>Rejim</th>
                <th>Konsultasiya</th>
                <th>Yenilənib</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const first = (JSON.parse(r.transcript) as { role: string; text: string }[]).find((m) => m.role === "user")?.text ?? "—";
                return (
                  <tr key={r.id} className={r.is_read ? "" : "unread"}>
                    <td>
                      <Link className="title" href={`/admin/chats/${r.id}`}>
                        {first.length > 70 ? first.slice(0, 70) + "…" : first}
                      </Link>{" "}
                      {!r.is_read && <span className="badge badge-new">Yeni</span>}
                    </td>
                    <td>{r.turns}</td>
                    <td>{r.locale.toUpperCase()}</td>
                    <td>{r.mode === "ai" ? "AI" : "Sadə"}</td>
                    <td>{r.consultation ? <span className="badge badge-on">Bəli</span> : "—"}</td>
                    <td style={{ color: "var(--ink-3)", whiteSpace: "nowrap" }}>{r.updated_at}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
