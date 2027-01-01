// i18n checks: no page falls back to English strings, string tables are consistent, client strings cover app.js, routing + hreflang.
// node tests/i18n.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "./load-worker.mjs";
import { LOCALES, BY, TABLE_LANGS, MISSES, DICT, CLIENT_DICT, localPath, splitLocale } from "../src/i18n.js";
import { ROWS, CLIENT_ROWS } from "../src/i18n-strings.js";
import { GUIDES } from "../src/landing.js";
import { renderPage } from "../src/pages.js";
const get = async (path, h = {}) => { const r = await worker.fetch(new Request("https://pixelsnap.test" + path, { headers: { "cf-connecting-ip": "1.1.1.1", ...h } }), {}); return { s: r.status, txt: await r.text(), h: r.headers }; };

// 1. routing helpers
assert.deepEqual(splitLocale("/ja/app"), { lang: "ja", page: "/app" });
assert.deepEqual(splitLocale("/pt-br"), { lang: "pt", page: "/" });
assert.deepEqual(splitLocale("/zh-tw/pricing"), { lang: "zh", page: "/pricing" });
assert.deepEqual(splitLocale("/jazz"), { lang: "en", page: "/jazz" });
assert.deepEqual(splitLocale("/app"), { lang: "en", page: "/app" });
assert.equal(localPath("de", "/"), "/de"); assert.equal(localPath("de", "/app"), "/de/app"); assert.equal(localPath("en", "/"), "/");

// 2. string tables
const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");
const same = new Set(); // identical to English on purpose (product names, palette lists, shared words)
for (const [name, rows] of [["ROWS", ROWS], ["CLIENT_ROWS", CLIENT_ROWS]]) {
  const keys = new Set();
  for (const row of rows) {
    assert.equal(row.length, 5, name + " row has en + 4 languages: " + row[0]);
    assert.ok(!keys.has(row[0]), name + " duplicate key " + row[0]); keys.add(row[0]);
    row.forEach((c, i) => { assert.ok(typeof c === "string" && c.length, name + " empty cell " + i + " in " + row[0]); });
    for (let i = 1; i < 5; i++) {
      assert.equal(ph(row[i]), ph(row[0]), name + " placeholders differ in " + TABLE_LANGS[i - 1] + ": " + row[0]);
      assert.equal(/<b>|<span|<\/b>|<\/span>/.test(row[i]), /<b>|<span|<\/b>|<\/span>/.test(row[0]), name + " markup differs in " + TABLE_LANGS[i - 1] + ": " + row[0]);
      if (row[i] === row[0]) same.add(TABLE_LANGS[i - 1] + "|" + row[0]);
    }
  }
}
const allowedSame = /^(es|pt|de)\|(Auto 8, PICO-8, Game Boy|Auto 8, PICO-8, Game Boy, Bayer|Game Boy \(4\)|Original|Palette|Plan: <b>Pro<\/b>|, |Sprite sheet|Dithering|Exportar PNG|Exportado\.|Exportado\. .*|Pro|Auto N)$|^(es|pt)\|Palette$|^(es|pt|de)\|(Original|Dithering|Sprite sheet|Palette|, )$/;
for (const k of same) assert.ok(allowedSame.test(k), "untranslated cell: " + k);

// 3. client strings cover app.js
const appjs = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
const used = new Set(); for (const m of appjs.matchAll(/\b[TF]\(\s*("(?:[^"\\]|\\.)*")\s*,/g)) used.add(JSON.parse(m[1]));
const successOnly = new Set(["Your license key is in the receipt e-mail from the payment provider and in its customer portal. Paste it in the tool under “Enter Pro license key”.", "Your Pro license key (already active in this browser, keep a copy):", "We have not received the payment notice yet. Reload this page in a minute, or check the receipt e-mail."]); // /success exists in English + 繁體中文 only
for (const k of used) { if (successOnly.has(k)) continue; for (const l of TABLE_LANGS) assert.ok(CLIENT_DICT[l].has(k), "client string missing in " + l + ": " + k); }
for (const l of TABLE_LANGS) { const r = await get("/static/i18n-" + l + ".js"); assert.equal(r.s, 200); assert.match(r.h.get("content-type"), /javascript/); const o = {}; new Function("window", r.txt)(o); assert.equal(Object.keys(o.PS_I18N).length, CLIENT_ROWS.length, l + " client table size"); }
assert.equal((await get("/static/i18n-en.js")).s, 404); assert.equal((await get("/static/i18n-xx.js")).s, 404);

// 4. every DOM id the client script touches exists on every localized tool page
const ids = new Set([...appjs.matchAll(/\$\("(\w+)"\)/g)].map((m) => m[1]));
const appIds = (h) => new Set([...h.matchAll(/ id="(\w+)"/g)].map((m) => m[1]));
const enIds = appIds((await get("/app")).txt);
for (const id of ids) if (!["claimMsg", "claimKey"].includes(id)) assert.ok(enIds.has(id), "en /app has #" + id);
for (const l of LOCALES.slice(1)) { const have = appIds((await get(localPath(l.code, "/app"))).txt); for (const id of enIds) assert.ok(have.has(id), l.code + " /app has #" + id); }

// 5. every localized page renders without falling back to English text
MISSES.clear();
const core = ["/", "/app", "/pricing", "/guides", "/404"];
for (const l of TABLE_LANGS) {
  for (const p of core) assert.ok(renderPage(p, { origin: "https://x", lang: l }), l + p);
  for (const s of Object.keys(GUIDES)) if (GUIDES[s][l]) assert.ok(renderPage("/" + s, { origin: "https://x", lang: l }), l + "/" + s);
}
assert.deepEqual([...MISSES], [], "strings without translation: " + [...MISSES].join(" ; "));

// 6. per-locale core pages: lang attribute, canonical, hreflang set, language menu, no English left in the visible chrome
const enTitle = {}; for (const p of core.slice(0, 4)) enTitle[p] = /<title>([^<]*)/.exec((await get(p)).txt)[1];
for (const l of LOCALES.slice(1)) {
  for (const p of core.slice(0, 4)) {
    const path = localPath(l.code, p), r = await get(path); assert.equal(r.s, 200, path);
    assert.ok(r.txt.includes('<html lang="' + l.html + '" '), path + " lang");
    assert.ok(r.txt.includes('<link rel="canonical" href="https://pixelsnap.indiepixeltools.com' + path + '">'), path + " canonical");
    const hs = [...r.txt.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    assert.equal(hs.length, LOCALES.length + 1, path + " hreflang count");
    for (const x of LOCALES) assert.ok(hs.some((m) => m[1] === x.hreflang && m[2] === "https://pixelsnap.indiepixeltools.com" + localPath(x.code, p)), path + " hreflang " + x.hreflang);
    assert.ok(hs.some((m) => m[1] === "x-default" && m[2] === "https://pixelsnap.indiepixeltools.com" + (p === "/" ? "/" : p)), path + " x-default");
    assert.notEqual(/<title>([^<]*)/.exec(r.txt)[1], enTitle[p], path + " title is localized");
    assert.ok(r.txt.includes('<details class="langmenu">'), path + " language menu");
    // internal links stay in language, except English-only pages marked (EN)
    for (const m of r.txt.replace(/<a class="lang"[^>]*>/g, "").matchAll(/<a ([^>]*)>([^<]*)/g)) {
      const hm = /href="(\/[^"#?]*)/.exec(m[1]); if (!hm || /^\/(static|favicon|samples)/.test(hm[1])) continue;
      if (/hreflang="en"/.test(m[1])) { assert.match(m[2], /\(EN\)$/, path + " English fallback link is marked (EN): " + hm[1]); assert.ok(!/^\/(zh-tw|ja|es|pt-br|de)(\/|$)/.test(hm[1]), path + " fallback goes to English"); }
      else assert.ok(hm[1] === "/ja/tokushoho" || hm[1] === l.prefix || hm[1].startsWith(l.prefix + "/"), path + " link stays in " + l.code + ": " + hm[1]); // footer link to the Japanese-only 特商法 page
    }
  }
  assert.ok((await get(localPath(l.code, "/app"))).txt.includes(TABLE_LANGS.includes(l.code) ? '<script src="/static/i18n-' + l.code + '.js">' : 'src="/static/app.js"'), l.code + " app loads its strings");
  for (const p of ["/privacy", "/terms", "/license", "/ai-pixel-art-fix", "/sprite-sheet-export"]) if (TABLE_LANGS.includes(l.code)) assert.equal((await get(localPath(l.code, p))).s, 404, l.code + p + " exists only in en + zh");
}
assert.ok(!(await get("/app")).txt.includes("/static/i18n-"), "English tool page loads no string table");
{
  const r = await worker.fetch(new Request("https://pixelsnap.test/ja/?x=1", { redirect: "manual" }), {});
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://pixelsnap.test/ja?x=1", "trailing slash redirects to the canonical URL");
  assert.equal((await worker.fetch(new Request("https://pixelsnap.test/zh-tw/guides/", { redirect: "manual" }), {})).status, 301);
  assert.equal((await get("/")).s, 200, "root stays");
  assert.equal((await get("/ja")).s, 200); assert.equal((await get("/ja/nonexistent")).s, 404);
}
assert.ok((await get("/ja/nonexistent")).txt.includes('lang="ja"'), "404 page is localized");

// 7. money paths: pricing shows both plans and the live checkout links in every language, refund window and terms link intact
for (const l of LOCALES) {
  const r = renderPage("/pricing", { origin: "https://x", lang: l.code, freeDaily: 5, checkout: { provider: "polar", monthly: "https://buy.example/m", yearly: "https://buy.example/y" } });
  for (const m of ['US$4', 'US$29', 'data-plan="monthly" href="https://buy.example/m"', 'data-plan="yearly" href="https://buy.example/y"', 'href="' + (l.code === 'zh' ? '/zh-tw/terms' : '/terms') + '"']) assert.ok(r.includes(m), l.code + ' pricing has ' + m);
  assert.ok(/7/.test(r.slice(r.indexOf("faq"))), l.code + " refund window shown");
}
// 8. inline head redirect: allowed by a CSP hash, one constant script on every page
{
  const { createHash } = await import("node:crypto");
  const { HEAD_JS } = await import("../src/pages.js");
  const hash = createHash("sha256").update(HEAD_JS).digest("base64");
  for (const p of ["/", "/ja/app", "/success", "/nope"]) {
    const r = await get(p);
    assert.ok(r.h.get("content-security-policy").includes("script-src 'self' 'sha256-" + hash + "'"), p + " CSP carries the head-script hash");
    assert.ok(r.txt.includes("<script>" + HEAD_JS + "</script>"), p + " has the head script, byte for byte");
    assert.ok(r.txt.indexOf("<script>") < r.txt.indexOf("<link rel=\"stylesheet\""), p + " redirect script runs before CSS");
    assert.ok(!/unsafe-inline'[^;]*script/.test(r.h.get("content-security-policy").split(";").find((x) => x.includes("script-src"))), "no unsafe-inline for scripts");
  }
  // simulate the script: saved choice, first visit, Simplified Chinese, missing pages
  const run = (cur, avail, saved, nav, path) => { let to = null; const win = { documentElement: { getAttribute: (k) => ({ "data-cur": cur, "data-avail": avail })[k] }, localStorage: { getItem: () => saved }, navigator: { languages: [nav], language: nav }, location: { pathname: path, search: "?a=1", hash: "", replace: (u) => { to = u; } } };
    new Function("document", "localStorage", "navigator", "location", HEAD_JS)(win, win.localStorage, win.navigator, win.location); return to; };
  const all = "en,zh,ja,es,pt,de";
  assert.equal(run("en", all, null, "ja-JP", "/app"), "/ja/app?a=1", "first visit follows the browser");
  assert.equal(run("en", all, null, "zh-TW", "/"), "/zh-tw?a=1"); assert.equal(run("en", all, null, "zh-HK", "/"), "/zh-tw?a=1"); assert.equal(run("en", all, null, "zh-Hant", "/pricing"), "/zh-tw/pricing?a=1");
  assert.equal(run("en", all, null, "zh-CN", "/"), null, "Simplified Chinese is not sent to the Traditional page"); assert.equal(run("en", all, null, "zh", "/"), null);
  assert.equal(run("en", all, null, "pt-PT", "/app"), "/pt-br/app?a=1");
  assert.equal(run("en", "en,zh", null, "ja", "/privacy"), null, "no redirect when the page does not exist in that language");
  assert.equal(run("en", all, "de", "en-US", "/app"), "/de/app?a=1", "saved choice redirects an English page");
  assert.equal(run("ja", all, "de", "ja", "/ja/app"), "/de/app?a=1", "saved choice redirects another language page");
  assert.equal(run("de", all, "en", "de", "/de/app"), "/app?a=1", "saved English is honoured");
  assert.equal(run("en", all, "en", "ja", "/app"), null, "saved English stays on English");
  assert.equal(run("ja", all, "ja", "ja", "/ja"), null);
  assert.equal(run("en", "en,zh", "ja", "ja", "/privacy"), null, "saved language without that page: stay");
  assert.equal(run("en", all, "de", "en", "/success"), "/de/success?a=1", "post-checkout page follows the saved language");
}

// 9. /success exists in every language, never indexed; reset time follows the visitor; Pro preview label; hubs list English guides as (EN)
for (const l of LOCALES) {
  const r = await get(localPath(l.code, "/success"));
  assert.equal(r.s, 200, l.code + " /success"); assert.ok(/<meta name="robots" content="noindex">/.test(r.txt), l.code + " success page renders");
  assert.ok(r.txt.includes('name="robots" content="noindex"'), l.code + " /success is noindex");
  assert.ok(!r.txt.includes('rel="alternate"'), l.code + " /success has no alternates");
}
{
  const sm = (await get("/sitemap.xml")).txt; assert.ok(!sm.includes("/success"), "success is not in the sitemap");
  for (const l of LOCALES) {
    const p = (await get(localPath(l.code, "/pricing"))).txt;
    assert.ok(/class="reset-utc" data-tpl="[^"]*\{time\}/.test(p), l.code + " pricing reset time template"); assert.ok(!/Taiwan|台灣時間|台湾|Taiwán/.test(p.slice(p.indexOf("reset-utc"), p.indexOf("reset-utc") + 400)), l.code + " no Taiwan time");
  }
  const proPages = ["/cga-palette-pixel-art", "/sweetie-16-palette-pixel-art", "/photo-to-perler-bead-pattern", "/photo-to-cross-stitch-pixel-pattern"], freePages = ["/image-to-8-bit", "/pixel-art-converter-for-sprites"];
  for (const p of proPages) assert.ok((await get(p)).txt.includes("Preview free · export needs Pro"), p + " Pro preset is labelled");
  for (const p of freePages) assert.ok(!(await get(p)).txt.includes("Preview free"), p + " free preset keeps the free label");
  for (const l of LOCALES.filter((x) => x.code !== "en")) {
    const h = (await get(localPath(l.code, "/guides"))).txt;
    assert.ok(/ \(EN\)<\/a>/.test(h) && h.includes('hreflang="en"'), l.code + " hub lists English guides marked (EN)");
    const n = (h.match(/<li><a href=/g) || []).length; assert.ok(n >= 26, l.code + " hub links the whole library (" + n + ")");
  }
}
console.log("ok   i18n: " + (ROWS.length + CLIENT_ROWS.length) + " string rows x 4 languages, no English fallbacks, routing, hreflang, menu");
