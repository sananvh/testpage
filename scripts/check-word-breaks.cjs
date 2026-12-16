// Finds words the browser split across two lines (a mid-word break, e.g. "Qiymətləndirm/ə"),
// on every page in the sitemap and at several screen widths. Links to external URLs are skipped.
// Usage: BASE_URL=http://127.0.0.1:3000 npm run check:words   [optional: WIDTHS=320,1280 FILTER=^/az]
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const widths = (process.env.WIDTHS || "320,360,390,768,1024,1280,1440").split(",").map(Number);
(async () => {
  const xml = await (await fetch(BASE + "/sitemap.xml")).text();
  const urls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))]
    .filter((u) => !process.env.FILTER || new RegExp(process.env.FILTER).test(u));
  const b = await chromium.launch();
  const found = new Map();
  for (const w of widths) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const u of urls) {
      await p.goto(BASE + u, { waitUntil: "load" });
      await p.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important} [style*='opacity']{opacity:1!important}" });
      await p.waitForTimeout(250);
      const hits = await p.evaluate(() => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const r = document.createRange();
        let n;
        while ((n = walker.nextNode())) {
          const el = n.parentElement;
          if (!el || el.closest("script,style,svg,[aria-hidden=true],.sr-only")) continue;
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const t = n.data;
          const re = /[^\s\-–—\/]{4,}/g; if (el.closest("a[href^=http]")) continue; let m;
          while ((m = re.exec(t))) {
            const s = m.index, e = s + m[0].length;
            r.setStart(n, s); r.setEnd(n, s + 1); const a = r.getBoundingClientRect();
            r.setStart(n, e - 1); r.setEnd(n, e); const z = r.getBoundingClientRect();
            if (!a.height || !z.height) continue;
            if (z.top - a.top > a.height * 0.5) out.push({ word: m[0], tag: el.tagName.toLowerCase(), cls: [el, el.parentElement, el.parentElement?.parentElement].map((x) => (x?.className || "").toString().split(" ")[0]).join(" < ") });
          }
        }
        return out;
      });
      for (const h of hits) {
        const k = `${h.word} <${h.tag} ${h.cls}>`;
        if (!found.has(k)) found.set(k, []);
        found.get(k).push(`${w}:${u}`);
      }
    }
    await p.close();
  }
  for (const [k, v] of found) console.log(k, "\n    ", v.slice(0, 6).join("  "), v.length > 6 ? `(+${v.length - 6})` : "");
  console.log(`${found.size} split word(s) on ${urls.length} pages × ${widths.length} widths`);
  await b.close();
  process.exitCode = found.size ? 1 : 0;
})();
