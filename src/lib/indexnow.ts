import "server-only";
import { locales } from "@/i18n/config";
import { SITE } from "@/lib/schema";

/**
 * IndexNow: tells Bing (which also feeds ChatGPT search and Copilot), Yandex, Seznam and Naver
 * that pages changed, so they recrawl them within minutes. Google does not use IndexNow.
 * Needs INDEXNOW_KEY in .env (8–128 letters, digits or "-"); the key is served at /indexnow-key.txt.
 */
export function indexNowKey(): string {
  const k = (process.env.INDEXNOW_KEY ?? "").trim();
  return /^[A-Za-z0-9-]{8,128}$/.test(k) ? k : "";
}

/** Notifies IndexNow about these site paths (without language prefix), in every language. Never throws. */
export function pingIndexNow(paths: string[]) {
  const key = indexNowKey();
  if (!key || process.env.NOINDEX === "1" || !paths.length) return;
  let host = "";
  try {
    host = new URL(SITE).host;
  } catch {
    return;
  }
  if (!host || host === "localhost" || host.startsWith("127.") || host.endsWith(".onrender.com")) return;
  const urlList = [...new Set(paths.flatMap((p) => locales.map((l) => `${SITE}/${l}${p}`)))].slice(0, 1000);
  fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation: `${SITE}/indexnow-key.txt`, urlList }),
    signal: AbortSignal.timeout(10_000),
  })
    .then((r) => {
      if (!r.ok && r.status !== 202) console.warn(`[indexnow] HTTP ${r.status}`);
    })
    .catch((e) => console.warn("[indexnow] failed:", e instanceof Error ? e.message : e));
}

/** Pages that change when an admin edits a record of this kind (resource key → paths). */
export function pathsFor(resource: string, slug?: string): string[] {
  const one = (base: string) => (slug ? [`${base}/${slug}`, base] : [base]);
  switch (resource) {
    case "news":
      return ["", ...one("/news")];
    case "services":
      return ["", ...one("/services")];
    case "products":
      return one("/products");
    case "own_products":
      return ["/products", "/research"];
    case "cves":
      return ["/research"];
    case "partners":
      return ["/partners"];
    case "clients":
      return ["/clients"];
    case "certificates":
      return ["/certificates"];
    case "faqs":
      return ["/faq"];
    default:
      return [];
  }
}
