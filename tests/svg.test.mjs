/**
 * 3.4 (retest): the SVG upload sanitizer. Runs in-process, no server needed:
 *   npm run test:security        (runs this file and security.test.mjs)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { sanitizeSvg } from "../src/lib/svg.ts";

const X = 'xmlns="http://www.w3.org/2000/svg"';
const ATTACKS = {
  "retest PoC <svg/onload=…>": "<svg/onload=alert(document.domain)>",
  "slash before handler with namespace": `<svg ${X}/onload=alert(1)><rect width="1" height="1"/></svg>`,
  "quote before handler": `<svg ${X} x="1"onload="alert(1)"><rect/></svg>`,
  "tab before handler": `<svg ${X}\tonload="alert(1)"/>`,
  "entity-encoded javascript: href": `<svg ${X}><a href="jav&#x61;script:alert(1)"><text>x</text></a></svg>`,
  "script element": `<svg ${X}><script>alert(1)</script></svg>`,
  "foreignObject + iframe": `<svg ${X}><foreignObject><iframe src="https://evil"/></foreignObject></svg>`,
  "animate rewriting href": `<svg ${X}><animate attributeName="href" values="javascript:alert(1)"/></svg>`,
  "external <use>": `<svg ${X}><use href="https://evil/x.svg#a"/></svg>`,
  "DOCTYPE / external entity": `<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg ${X}><text>&x;</text></svg>`,
  "style @import": `<svg ${X}><style>@import url(https://evil/x.css)</style></svg>`,
  "css url() to another host": `<svg ${X}><rect style="fill:url(https://evil/a)"/></svg>`,
  "data:text/html image": `<svg ${X}><image href="data:text/html,<script>alert(1)</script>"/></svg>`,
};
const ACTIVE = /on[a-z]+\s*=|<script|javascript:|foreignObject|https?:\/\/evil|<!ENTITY|@import/i;

for (const [name, svg] of Object.entries(ATTACKS)) {
  test(`3.4 SVG upload: ${name} is rejected or stored inert`, () => {
    let out;
    try { out = sanitizeSvg(svg); } catch { return; } // rejected with a message: fine
    assert.doesNotMatch(out, ACTIVE);
  });
}

test("3.4 SVG upload: the real Cyberpoint logos are accepted unchanged in shape", () => {
  for (const f of ["logo.svg", "logo-reversed.svg", "logo-slogan.svg", "logo-slogan-reversed.svg"]) {
    const raw = fs.readFileSync(new URL(`../public/brand/${f}`, import.meta.url), "utf8");
    const out = sanitizeSvg(raw);
    assert.match(out, /viewBox="/, `${f} lost viewBox`);
    assert.equal((out.match(/<path/g) || []).length, (raw.match(/<path/g) || []).length, `${f} lost paths`);
  }
});
