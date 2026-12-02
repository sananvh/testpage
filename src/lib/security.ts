import "server-only";
import { get, run } from "./db";

/**
 * Visitor IP for rate limiting.
 *
 * Never trust the left-most X-Forwarded-For entry: the visitor writes it. A reverse proxy
 * (Nginx `proxy_add_x_forwarded_for`, Render, Cloudflare…) appends the address it actually saw,
 * so the trustworthy value is counted from the right:
 *   TRUSTED_PROXY_HOPS=1 (default)  one proxy in front of the app (Nginx on the VPS)
 *   CLIENT_IP_HEADER=true-client-ip,cf-connecting-ip  headers your edge (Cloudflare, Render) overwrites;
 *     the first one present wins. Only set this when such an edge is really in front, otherwise a
 *     visitor could send the header themselves.
 * The app port must not be reachable directly from the internet (docker-compose binds 127.0.0.1).
 */
export function clientIp(h: Headers): string {
  for (const name of (process.env.CLIENT_IP_HEADER ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean)) {
    const v = h.get(name)?.split(",")[0]?.trim();
    if (v) return v.slice(0, 64);
  }
  const xff = h.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
    const hops = Math.min(10, Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1));
    const ip = parts[parts.length - hops] ?? parts[0];
    if (ip) return ip.slice(0, 64);
  }
  return h.get("x-real-ip")?.trim().slice(0, 64) || "local";
}

/* ---------- Sliding-window limiter, persisted in SQLite (table rate_hits) ----------
 * Counters survive restarts and redeploys, and there is no in-memory cap that a flood of unique
 * keys could use to wipe them. Rows older than the longest window in use (24 h) are pruned. */
const KEEP_MS = 24 * 60 * 60 * 1000;
const PRUNE_EVERY_MS = 60 * 1000;
let lastPrune = 0;

const k = (key: string) => key.slice(0, 200);

function prune(now: number) {
  if (now - lastPrune < PRUNE_EVERY_MS) return;
  lastPrune = now;
  run("DELETE FROM rate_hits WHERE ts < ?", now - KEEP_MS);
}

/** Records one hit and returns false when `max` hits already happened within `windowMs`. */
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  prune(now);
  // Count and insert in one statement, so the check and the hit cannot be separated.
  const res = run(
    "INSERT INTO rate_hits (key, ts) SELECT ?, ? WHERE (SELECT COUNT(*) FROM rate_hits WHERE key = ? AND ts > ?) < ?",
    k(key), now, k(key), now - windowMs, max,
  );
  return Number(res.changes) > 0;
}

/** Number of recorded hits for `key` within `windowMs`, without recording a new one. */
export function hits(key: string, windowMs: number): number {
  return get<{ n: number }>("SELECT COUNT(*) AS n FROM rate_hits WHERE key = ? AND ts > ?", k(key), Date.now() - windowMs)?.n ?? 0;
}

/** Records a hit without checking a limit (e.g. a failed login for an account). */
export function recordHit(key: string) {
  const now = Date.now();
  prune(now);
  run("INSERT INTO rate_hits (key, ts) VALUES (?, ?)", k(key), now);
}

export function clearHits(key: string) {
  run("DELETE FROM rate_hits WHERE key = ?", k(key));
}

/* ---------- Request bodies with a hard size cap ---------- */
/** Reads at most `max` bytes; returns null when the body is larger (checked before and while reading). */
export async function readBody(request: Request, max: number): Promise<Buffer | null> {
  const declared = Number(request.headers.get("content-length") || "0");
  if (declared > max) return null;
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
