import "server-only";
import createDOMPurify from "dompurify";
import { JSDOM } from "jsdom";

/**
 * SVG uploads (Logo və paylaşım şəkli). Three layers:
 *  1. a quick pre-check that rejects obviously active content with a clear message;
 *  2. DOMPurify (maintained sanitizer, SVG profile) cleans the file, and only its output is stored;
 *  3. the output must be a single well-formed <svg> document and pass the pre-check again.
 * The files are still served from /brand/live with `default-src 'none'` and nosniff, and embedded
 * with <img>, which never runs SVG script.
 */

const window = new JSDOM("").window;
const DOMPurify = createDOMPurify(window as unknown as Parameters<typeof createDOMPurify>[0]);

const FORBID_TAGS = ["script", "style", "foreignObject", "iframe", "embed", "object", "a", "animate", "animateMotion", "animateTransform", "set", "handler", "listener"];

const NAMED: Record<string, string> = { colon: ":", tab: "\t", newline: "\n", lpar: "(", rpar: ")", sol: "/", period: ".", quot: '"', apos: "'", amp: "&", lt: "<", gt: ">" };

/** Rejects active content in raw text, also after decoding entities. */
export function svgLooksActive(raw: string): boolean {
  const decoded = raw
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16) || 32))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Number(d) || 32))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
  const bad = [
    /<!(?:DOCTYPE|ENTITY)/i,
    /<\s*(?:script|foreignObject|iframe|embed|object|a|animate\w*|set|handler|listener|style)\b/i,
    // event handlers, whatever comes before them: space, slash (<svg/onload=…), quote or start
    /(?:^|[\s/"'<>])on[a-z]+\s*=/i,
    /(?:xlink:)?href\s*=\s*["']?\s*(?!#|data:image\/(?:png|jpe?g|gif|webp);base64,)/i,
    /url\(\s*["']?\s*(?!#)/i,
    /@import/i,
  ];
  const squashed = decoded.replace(/[\u0000- ]+/g, "");
  return bad.some((re) => re.test(raw) || re.test(decoded)) || /javascript:|vbscript:|data:text/i.test(squashed);
}

/** Returns the cleaned SVG text, or throws an Error with a message for the admin. */
export function sanitizeSvg(raw: string): string {
  if (!/<svg[\s>/]/i.test(raw)) throw new Error("SVG faylı tanınmadı.");
  if (svgLooksActive(raw)) throw new Error("SVG-də skript, hadisə atributu (on…), link və ya aktiv məzmun var. Təmiz SVG yükləyin.");

  const clean = DOMPurify.sanitize(raw, {
    USE_PROFILES: { svg: true, svgFilters: true },
    ADD_ATTR: ["role"],
    FORBID_TAGS,
    ALLOW_DATA_ATTR: false,
  }).trim();

  if (!/^<svg[\s>]/i.test(clean) || !/<\/svg>$/i.test(clean)) throw new Error("SVG təmizləndikdən sonra boş qaldı. Başqa SVG və ya PNG yükləyin.");
  if (svgLooksActive(clean)) throw new Error("SVG təmizlənə bilmədi. PNG yükləyin.");
  // Must be a well-formed standalone SVG document (it is served as image/svg+xml).
  try {
    const doc = new JSDOM(clean, { contentType: "image/svg+xml" }).window.document;
    if (doc.documentElement.localName !== "svg") throw new Error("not svg");
  } catch {
    throw new Error("SVG faylı düzgün deyil. Başqa SVG və ya PNG yükləyin.");
  }
  return clean.includes("xmlns=") ? clean : clean.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
}
