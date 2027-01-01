// SEO / landing page checks across all six languages: content quality gates, links, canonical, hreflang, sitemap, palettes vs app.
// node tests/seo.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "./load-worker.mjs";
import { GUIDES, PALETTES, EXTRA_PALETTES, GROUPS } from "../src/landing.js";
import { LOCALES, BY, localPath } from "../src/i18n.js";
const env = {};
const get = async (path) => { const r = await worker.fetch(new Request("https://pixelsnap.test" + path, { headers: { "cf-connecting-ip": "1.1.1.1" } }), env); return { s: r.status, txt: await r.text(), h: r.headers }; };
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
const slugs = Object.keys(GUIDES);
const CJK = new Set(["zh", "ja"]);
assert.ok(slugs.length >= 26, "at least 26 guides, have " + slugs.length);

// palettes match the real ones in app.js
const appjs = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
for (const [name, list] of Object.entries(PALETTES)) {
  const m = appjs.match(new RegExp(name + ': hexList\\("([^"]+)"\\)'));
  assert.ok(m, "palette in app.js: " + name);
  assert.deepEqual(list.map((x) => x.toUpperCase()), m[1].split(" ").map((x) => x.toUpperCase()), "palette " + name + " matches app.js");
}
for (const [name, list] of Object.entries(EXTRA_PALETTES)) assert.ok(list.length >= 2 && list.every((h) => /^[0-9a-f]{6}$/i.test(h)), "extra palette " + name);
assert.equal(PALETTES.nes.length, 55, "guides say the NES palette has 55 entries");
// presets only use values the tool knows
const known = new Set(["auto8", "pico8", "gameboy", "nes", "endesga32", "cga", "autoN", "custom", "none"]);
for (const s of slugs) for (const l of LOCALES.map((x) => x.code)) {
  const g = GUIDES[s][l]; if (!g) continue;
  const q = new URLSearchParams(g.preset || "");
  if (q.get("palette")) assert.ok(known.has(q.get("palette")), s + " preset palette");
  if (q.get("palette") === "custom") assert.match(q.get("custom") || "", /^([0-9a-f]{6}-)+[0-9a-f]{6}$/i, s + " custom palette param");
  if (q.get("dither")) assert.ok(["none", "bayer", "floyd"].includes(q.get("dither")), s + " preset dither");
  if (q.get("width")) assert.ok(+q.get("width") >= 8 && +q.get("width") <= 256, s + " preset width");
  if (q.get("scale")) assert.ok(+q.get("scale") >= 1 && +q.get("scale") <= 16, s + " preset scale");
}

const titles = new Map(), descs = new Map(), shingles = {};
const wordSh = (txt) => { const w = txt.toLowerCase().split(/\s+/); const set = new Set(); for (let i = 0; i + 5 <= w.length; i++) set.add(w.slice(i, i + 5).join(" ")); return set; };
const charSh = (txt) => { const t = txt.replace(/\s/g, ""); const set = new Set(); for (let i = 0; i + 9 <= t.length; i += 1) set.add(t.slice(i, i + 9)); return set; };
let pages = 0;
for (const s of slugs) {
  const have = LOCALES.map((x) => x.code).filter((l) => GUIDES[s][l]);
  for (const l of have) {
    const g = GUIDES[s][l];
    const path = localPath(l, "/" + s), prefix = BY[l].prefix; pages++;
    const r = await get(path); assert.equal(r.s, 200, path);
    const title = (r.txt.match(/<title>([^<]*)<\/title>/) || [])[1], desc = (r.txt.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    const cjk = CJK.has(l);
    assert.ok(title && title.length >= (cjk ? 15 : 25) && title.length <= (cjk ? 70 : 100), path + " title length " + (title || "").length);
    assert.ok(desc && desc.length >= (cjk ? 35 : 60) && desc.length <= (cjk ? 130 : 200), path + " description length " + (desc || "").length);
    if (l === "en") assert.ok(title.length <= 66, path + " title may be truncated in results: " + title.length);
    else if (!cjk) assert.ok(title.length <= 72, path + " title may be truncated in results: " + title.length);
    assert.ok(!titles.has(title) && !descs.has(desc), path + " duplicate title/description");
    titles.set(title, path); descs.set(desc, path);
    assert.ok(r.txt.startsWith("<!doctype html><html lang=\"" + BY[l].html + "\" data-cur="), path + " html lang");
    assert.equal((r.txt.match(/<h1[ >]/g) || []).length, 1, path + " exactly one h1");
    assert.ok(r.txt.includes('<link rel="canonical" href="https://pixelsnap.indiepixeltools.com' + path + '">'), path + " canonical");
    assert.ok(r.txt.includes('property="og:image"') && r.txt.includes('name="twitter:card" content="summary_large_image"'), path + " og");
    assert.ok(r.txt.includes('property="og:locale" content="' + BY[l].og + '"'), path + " og:locale");
    assert.ok(r.txt.includes('name="google-site-verification"'), path + " gsc");
    const text = strip(r.txt.slice(r.txt.indexOf("<main>"), r.txt.indexOf("</main>")));
    const words = cjk ? text.replace(/\s/g, "").length / 1.6 : text.split(" ").length;
    assert.ok(words >= (cjk ? 300 : l === "en" ? 420 : 380), path + " has substance: " + Math.round(words) + " words");
    assert.ok(g.faq.length >= 2, path + " faq");
    assert.match(r.txt, /<h2>(Related guides|相關教學|関連ガイド|Guías relacionadas|Guias relacionados|Weitere Anleitungen)<\/h2><ul class="rel">/, path + " related guides list");
    assert.ok(r.txt.includes('class="btn" href="' + prefix + '/app'), path + " cta to /app in same language");
    // hreflang: exactly the languages the page exists in, plus x-default = English; single-language pages have none
    const alts = [...r.txt.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]);
    if (have.length === 1) assert.equal(alts.length, 0, path + " single-language page has no hreflang");
    else {
      assert.deepEqual(alts.map((a) => a[0]).sort(), have.map((x) => BY[x].hreflang).concat("x-default").sort(), path + " hreflang set");
      for (const x of have) assert.ok(alts.some((a) => a[0] === BY[x].hreflang && a[1] === "https://pixelsnap.indiepixeltools.com" + localPath(x, "/" + s)), path + " hreflang url " + x);
      assert.ok(alts.some((a) => a[0] === "x-default" && a[1] === "https://pixelsnap.indiepixeltools.com/" + s), path + " x-default is English");
    }
    // language menu: every other language listed; links to the same page only where it exists
    const menu = [...r.txt.matchAll(/<a class="lang" data-lang="(\w+)"[^>]*href="([^"]*)"/g)].map((m) => [m[1], m[2]]);
    assert.equal(menu.length, LOCALES.length - 1, path + " language menu size");
    for (const [code, h] of menu) assert.equal(h, have.includes(code) ? localPath(code, "/" + s) : localPath(code, "/"), path + " menu link " + code);
    // every internal link resolves and stays in the page language (English fallbacks are marked hreflang="en")
    for (const m of r.txt.replace(/<a class="lang"[^>]*>/g, "").matchAll(/<a ([^>]*)>/g)) {
      const hm = /href="(\/[^"#?]*)/.exec(m[1]); if (!hm) continue;
      const hrefp = hm[1]; if (/^\/(static|favicon|samples)/.test(hrefp)) continue;
      const rr = await get(hrefp); assert.equal(rr.s, 200, path + " links to " + hrefp);
      if (l !== "en" && hrefp !== "/ja/tokushoho" && !/hreflang="en"/.test(m[1])) assert.ok(hrefp === prefix || hrefp.startsWith(prefix + "/"), path + " " + l + " page links to another language: " + hrefp);
      if (l === "en" && hrefp !== "/ja/tokushoho") assert.ok(!/^\/(zh-tw|ja|es|pt-br|de)(\/|$)/.test(hrefp), path + " en page links to another language: " + hrefp); // the footer links every locale to the Japanese 特商法 page
    }
    // nothing that looks like template debris
    assert.ok(!/undefined|\[object|\{\{|NaN/.test(r.txt), path + " debris");
    (shingles[l] ||= []).push([s, (cjk ? charSh : wordSh)(text.split(/Related guides|相關教學|関連ガイド|Guías relacionadas|Guias relacionados|Weitere Anleitungen/)[0])]);
  }
}
// near-duplicate check: any two guides in one language sharing more than 25% of the smaller page is thin/duplicate
let worst = 0;
for (const [l, list] of Object.entries(shingles)) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
  let n = 0; for (const x of list[i][1]) if (list[j][1].has(x)) n++;
  const ratio = n / Math.min(list[i][1].size, list[j][1].size); worst = Math.max(worst, ratio);
  assert.ok(ratio < 0.25, l + ": near-duplicate pages " + list[i][0] + " / " + list[j][0] + " " + ratio.toFixed(2));
}
// related slugs exist; the hub of each language lists exactly the guides it has; missing translations 404
const grouped = new Set(GROUPS.flatMap((g) => g.slugs));
for (const l of LOCALES.map((x) => x.code)) {
  const hub = (await get(localPath(l, "/guides"))).txt;
  for (const s of slugs) {
    if (l === "en") { assert.ok(grouped.has(s), "hub group lists " + s); for (const r of GUIDES[s].en.rel) assert.ok(GUIDES[r] || ["ai-pixel-art-fix", "sprite-sheet-export"].includes(r), s + " related " + r); }
    if (GUIDES[s][l]) assert.ok(hub.includes('href="' + localPath(l, "/" + s) + '"'), l + " hub links " + s);
    else if (l !== "en") assert.equal((await get(localPath(l, "/" + s))).s, 404, l + " page that is not translated 404s: " + s);
  }
  for (const g of GROUPS) assert.ok(g[l], "group name in " + l + ": " + g.en);
}
// sitemap: one <url> per language version, each with the full alternate set
const sm = (await get("/sitemap.xml")).txt;
for (const s of slugs) {
  const have = LOCALES.map((x) => x.code).filter((l) => GUIDES[s][l]);
  for (const l of LOCALES.map((x) => x.code)) assert.equal(sm.includes("<loc>https://pixelsnap.indiepixeltools.com" + localPath(l, "/" + s) + "</loc>"), have.includes(l), "sitemap " + l + " " + s);
}
for (const l of LOCALES) for (const p of ["/", "/app", "/pricing", "/guides"]) assert.ok(sm.includes("<loc>https://pixelsnap.indiepixeltools.com" + localPath(l.code, p) + "</loc>"), "sitemap " + l.code + p);
for (const l of LOCALES) assert.ok(sm.includes('<xhtml:link rel="alternate" hreflang="' + l.hreflang + '" href="https://pixelsnap.indiepixeltools.com' + localPath(l.code, "/app") + '"/>'), "sitemap alternate " + l.code);
assert.ok(!sm.includes("/ja/privacy") && !sm.includes("/ja/license"), "legal pages are not listed in languages that lack them");
assert.ok(sm.includes("<lastmod>") && sm.includes("/guides</loc>") && !sm.includes("/success"), "sitemap basics");
const robots = (await get("/robots.txt")).txt; assert.match(robots, /Sitemap: https:\/\/pixelsnap\.indiepixeltools\.com\/sitemap\.xml/);
assert.equal((await get("/og.png")).h.get("content-type"), "image/png");
assert.equal((await get("/9f2c61b7d04e48a5b3e8c1d7a6f05e93.txt")).txt, "9f2c61b7d04e48a5b3e8c1d7a6f05e93");
console.log("ok   seo: " + slugs.length + " guides, " + pages + " guide pages in 6 languages, worst overlap " + worst.toFixed(2) + ", sitemap " + (sm.match(/<loc>/g) || []).length + " urls");
