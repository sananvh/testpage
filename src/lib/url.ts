/**
 * One check for every link an admin can store (partner / client / product sites, social links,
 * map link). Only absolute web addresses pass: javascript:, data:, vbscript:, protocol-relative
 * (//host) and relative values return "". Used when saving (admin) and again when rendering, so a
 * bad value already in the database never reaches an href either.
 */
export function safeLink(value: unknown, opts: { httpsOnly?: boolean } = {}): string {
  if (typeof value !== "string") return "";
  const v = value.trim();
  if (!v || v.length > 2000 || /[\s"'<>\\`]/.test(v)) return "";
  if (!/^https?:\/\//i.test(v)) return "";
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return "";
  }
  const ok = opts.httpsOnly ? u.protocol === "https:" : u.protocol === "https:" || u.protocol === "http:";
  return ok && u.hostname ? v : "";
}

/** Error text for the admin when a link does not pass safeLink. */
export const LINK_ERROR = (label: string, httpsOnly?: boolean) =>
  `“${label}”: link ${httpsOnly ? "https://" : "http:// və ya https://"} ilə başlayan tam ünvan olmalıdır.`;
