// SEO / landing page checks: content quality gates, links, canonical, hreflang, sitemap, palettes vs app.
// node tests/seo.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "./load-worker.mjs";
import { GUIDES, PALETTES, GROUPS } from "../src/landing.js";
const env = {};
const get = async (path) => { const r = await worker.fetch(new Request("https://pixelsnap.test" + path, { headers: { "cf-connecting-ip": "1.1.1.1" } }), env); return { s: r.status, txt: await r.text(), h: r.headers }; };
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
const slugs = Object.keys(GUIDES);
assert.ok(slugs.length >= 18, "at least 18 guides");

// palettes match the real ones in app.js
const appjs = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
for (const [name, list] of Object.entries(PALETTES)) {
  const m = appjs.match(new RegExp(name + ': hexList\\("([^"]+)"\\)'));
  assert.ok(m, "palette in app.js: " + name);
  assert.deepEqual(list.map((x) => x.toUpperCase()), m[1].split(" ").map((x) => x.toUpperCase()), "palette " + name + " matches app.js");
}
// presets only use values the tool knows
const palOpts = [...appjs.matchAll(/value="(\w+)"/g)];
const known = new Set(["auto8", "pico8", "gameboy", "nes", "endesga32", "cga", "autoN", "custom", "none"]);
for (const s of slugs) for (const l of ["en", "zh"]) {
  const g = GUIDES[s][l]; if (!g) continue;
  const q = new URLSearchParams(g.preset || "");
  if (q.get("palette")) assert.ok(known.has(q.get("palette")), s + " preset palette");
  if (q.get("dither")) assert.ok(["none", "bayer", "floyd"].includes(q.get("dither")), s + " preset dither");
  if (q.get("width")) assert.ok(+q.get("width") >= 8 && +q.get("width") <= 256, s + " preset width");
}

const titles = new Map(), descs = new Map(), shingles = [];
const sh = (txt) => { const w = txt.toLowerCase().split(/\s+/); const set = new Set(); for (let i = 0; i + 5 <= w.length; i++) set.add(w.slice(i, i + 5).join(" ")); return set; };
for (const s of slugs) {
  for (const l of ["en", "zh"]) {
    const g = GUIDES[s][l]; if (!g) continue;
    const path = (l === "zh" ? "/zh-tw" : "") + "/" + s;
    const r = await get(path); assert.equal(r.s, 200, path);
    const title = (r.txt.match(/<title>([^<]*)<\/title>/) || [])[1], desc = (r.txt.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    assert.ok(title && title.length >= 25 && title.length <= 100, path + " title length " + (title || "").length);
    assert.ok(desc && desc.length >= (l === "zh" ? 35 : 60) && desc.length <= (l === "zh" ? 130 : 200), path + " description length " + (desc || "").length);
    if (l === "en") assert.ok(title.length <= 66, path + " title may be truncated in results: " + title.length);
    assert.ok(!titles.has(title) && !descs.has(desc), path + " duplicate title/description");
    titles.set(title, path); descs.set(desc, path);
    assert.equal((r.txt.match(/<h1[ >]/g) || []).length, 1, path + " exactly one h1");
    assert.ok(r.txt.includes('<link rel="canonical" href="https://pixelsnap.test' + path + '">'), path + " canonical");
    assert.ok(r.txt.includes('property="og:image"') && r.txt.includes('name="twitter:card" content="summary_large_image"'), path + " og");
    assert.ok(r.txt.includes('name="google-site-verification"'), path + " gsc");
    const text = strip(r.txt.slice(r.txt.indexOf("<main>"), r.txt.indexOf("</main>")));
    const words = l === "zh" ? text.replace(/\s/g, "").length / 1.6 : text.split(" ").length;
    assert.ok(words >= (l === "zh" ? 300 : 420), path + " has substance: " + Math.round(words) + " words");
    assert.ok(g.faq.length >= 2, path + " faq");
    assert.match(r.txt, /<h2>(Related guides|相關教學)<\/h2>/, path + " related");
    assert.ok(r.txt.includes('class="btn" href="' + (l === "zh" ? "/zh-tw" : "") + '/app'), path + " cta to /app");
    const both = !!GUIDES[s].zh;
    if (both) assert.ok(r.txt.includes('hreflang="zh-Hant-TW"') && r.txt.includes('hreflang="x-default"'), path + " hreflang pair");
    else assert.ok(!r.txt.includes("hreflang=") && r.txt.includes('name="ps-no-zh"'), path + " en-only: no hreflang");
    // every internal link resolves and stays in the page language
    for (const m of r.txt.replace(/<a class="lang"[^>]*>/g, "").matchAll(/href="(\/[^"#?]*)/g)) {
      const hrefp = m[1]; if (/^\/(static|favicon)/.test(hrefp)) continue;
      const rr = await get(hrefp); assert.equal(rr.s, 200, path + " links to " + hrefp);
      if (l === "zh") assert.ok(hrefp.startsWith("/zh-tw"), path + " zh page links to english page " + hrefp);
    }
    // nothing that looks like template debris
    assert.ok(!/undefined|\[object|\{\{/.test(r.txt), path + " debris");
    if (l === "en") shingles.push([s, sh(text.split("Related guides")[0])]);
  }
}
// near-duplicate check (5-word shingles): any two guides sharing more than 25% of the smaller page is thin/duplicate
let worst = 0;
for (let i = 0; i < shingles.length; i++) for (let j = i + 1; j < shingles.length; j++) {
  let n = 0; for (const x of shingles[i][1]) if (shingles[j][1].has(x)) n++;
  const ratio = n / Math.min(shingles[i][1].size, shingles[j][1].size); worst = Math.max(worst, ratio);
  assert.ok(ratio < 0.25, "near-duplicate pages " + shingles[i][0] + " / " + shingles[j][0] + " " + ratio.toFixed(2));
}
// related slugs exist, hub lists everything, en-only slugs 404 in zh
const hub = (await get("/guides")).txt, hubZh = (await get("/zh-tw/guides")).txt;
const grouped = new Set(GROUPS.flatMap((g) => g.slugs));
for (const s of slugs) {
  assert.ok(grouped.has(s), "hub group lists " + s); assert.ok(hub.includes('href="/' + s + '"'), "hub links " + s);
  for (const r of GUIDES[s].en.rel) assert.ok(GUIDES[r] || ["ai-pixel-art-fix", "sprite-sheet-export"].includes(r), s + " related " + r);
  if (!GUIDES[s].zh) assert.equal((await get("/zh-tw/" + s)).s, 404, "en-only in zh 404: " + s); else assert.ok(hubZh.includes('href="/zh-tw/' + s + '"'), "zh hub links " + s);
}
// sitemap
const sm = (await get("/sitemap.xml")).txt;
for (const s of slugs) { assert.ok(sm.includes("<loc>https://pixelsnap.test/" + s + "</loc>"), "sitemap " + s); assert.equal(sm.includes("<loc>https://pixelsnap.test/zh-tw/" + s + "</loc>"), !!GUIDES[s].zh, "sitemap zh " + s); }
assert.ok(sm.includes("<lastmod>") && sm.includes("/guides</loc>") && !sm.includes("/success"), "sitemap basics");
const robots = (await get("/robots.txt")).txt; assert.match(robots, /Sitemap: https:\/\/pixelsnap\.test\/sitemap\.xml/);
assert.equal((await get("/og.png")).h.get("content-type"), "image/png");
assert.equal((await get("/9f2c61b7d04e48a5b3e8c1d7a6f05e93.txt")).txt, "9f2c61b7d04e48a5b3e8c1d7a6f05e93");
console.log("ok   seo: " + slugs.length + " guides, " + slugs.filter((s) => GUIDES[s].zh).length + " zh, worst overlap " + worst.toFixed(2));
