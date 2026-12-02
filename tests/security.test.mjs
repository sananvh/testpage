/**
 * Security regression tests (external pentest, November 2026). Black-box: they only send HTTP
 * requests, so they run against any deployment:
 *
 *   BASE_URL=https://cyberpoint-test.onrender.com npm run test:security
 *
 * Default BASE_URL is http://localhost:3000 (npm run build && npm start).
 */
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const LOCALES = ["az", "en", "ru"];
const get = (path, init = {}) => fetch(BASE + path, { redirect: "manual", ...init });

/* 3.1: admin pages render nothing (and change nothing) without a valid session */
const ADMIN_PAGES = [
  "/admin", "/admin/submissions", "/admin/submissions/1", "/admin/chats", "/admin/chats/1",
  "/admin/news", "/admin/news/1", "/admin/news/new", "/admin/texts", "/admin/texts/home",
  "/admin/settings", "/admin/account", "/admin/brand", "/admin/menu", "/admin/seo", "/admin/privacy",
];

test("3.1 admin pages without a cookie redirect before rendering", async () => {
  for (const path of ADMIN_PAGES) {
    const r = await get(path);
    const body = await r.text();
    assert.equal(r.status, 307, `${path} status`);
    assert.match(r.headers.get("location") ?? "", /\/admin\/login$/, `${path} location`);
    assert.ok(body.length < 200, `${path} body should be empty, got ${body.length} bytes`);
  }
});

test("3.1 admin pages with a forged session cookie leak no admin data", async () => {
  const forged = `cp_admin=${Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url")}`;
  for (const path of ["/admin/submissions", "/admin/submissions/1", "/admin/chats/1", "/admin/account"]) {
    const r = await get(path, { headers: { cookie: forged } });
    const body = await r.text();
    assert.equal(r.status, 307, `${path} status`);
    assert.doesNotMatch(body, /mailto:|Cavab yaz|Oxunmamış et|Ziyarətçi|totp|password_hash/i, `${path} body leaks admin content`);
  }
});

/* 3.9: repeated query parameters never crash a page */
test("3.9 GET /{locale}/search?q=a&q=b returns 200 in every locale", async () => {
  for (const l of LOCALES) {
    for (const qs of ["q=a&q=b", "q=SOC&q=x", "q[]=a&q[]=b", "q=a"]) {
      const r = await get(`/${l}/search?${qs}`);
      assert.equal(r.status, 200, `/${l}/search?${qs}`);
    }
  }
});

test("3.9 other pages with repeated parameters return 200", async () => {
  for (const path of ["/az/news?page=1&page=2", "/az/contact?topic=soc&topic=x", "/admin/login?error=a&error=b"]) {
    assert.equal((await get(path)).status, 200, path);
  }
});

/* 3.7: no stored link can become a script / data URL */
test("3.7 public pages contain no javascript:, data: or vbscript: links", async () => {
  for (const path of ["/az", "/az/partners", "/en/clients", "/ru/contact", "/az/products", "/az/research"]) {
    const html = await (await get(path)).text();
    const bad = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&")).filter((h) => /^\s*(javascript|data|vbscript):/i.test(h));
    assert.deepEqual(bad, [], `${path} has unsafe links`);
  }
});

/* Baseline headers that the earlier fixes rely on */
test("CSP and security headers are present", async () => {
  const r = await get("/az");
  assert.match(r.headers.get("content-security-policy") ?? "", /script-src 'self' 'nonce-/);
  assert.match(r.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
});
