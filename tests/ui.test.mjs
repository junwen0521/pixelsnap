// Browser test with headless Chrome (puppeteer-core): desktop + mobile, upload, grid fix, export, gating, language.
// BASE_URL=http://127.0.0.1:8799 CHROME=/usr/bin/google-chrome IMG_DIR=/path/with/demon.png [PS_TEST_LICENSE=...] node tests/ui.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { execFileSync } from "node:child_process";
import { GUIDES } from "../src/landing.js";
import { renderPage } from "../src/pages.js";
import { LOCALES, localPath } from "../src/i18n.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8799", IMG = process.env.IMG_DIR || tmpdir() + "/pixelsnap-real", SHOTS = process.env.SHOTS || "";
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
async function open(path, { mobile = false, lang = "en-US", dl, width = 0, tz = "", seed = null } = {}) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(path + ": " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/status of 40[239]/.test(m.text())) errors.push(path + ": " + m.text()); });
  await page.evaluateOnNewDocument((l) => { Object.defineProperty(navigator, "languages", { get: () => [l] }); Object.defineProperty(navigator, "language", { get: () => l }); }, lang);
  if (tz) await page.emulateTimezone(tz);
  if (seed) await page.evaluateOnNewDocument((s) => { try { for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); } catch (e) {} }, seed);
  if (mobile || width) await page.setViewport({ width: width || 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); else await page.setViewport({ width: 1280, height: 900 });
  if (dl) { const s = await page.createCDPSession(); await s.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl, browserContextId: ctx.id, eventsEnabled: true }); }
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  return { page, ctx };
}
const waitFile = async (dir, re, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { const f = readdirSync(dir).find((x) => re.test(x) && !/crdownload$/.test(x)); if (f) return join(dir, f); await new Promise((r) => setTimeout(r, 200)); } return null; };

// 1. every page, desktop + mobile: 200, no JS errors, no horizontal overflow on mobile
const PAGES = ["/", "/app", "/pricing", "/guides", "/ai-pixel-art-fix", "/sprite-sheet-export", "/license", "/privacy", "/terms", "/sweetie-16-palette-pixel-art", "/cga-palette-pixel-art", "/pixel-art-converter-for-sprites", "/photo-to-perler-bead-pattern"];
for (const l of LOCALES.slice(1)) for (const p of ["/", "/app", "/pricing", "/guides", "/photo-to-cross-stitch-pixel-pattern", "/image-to-pixel-art"]) PAGES.push(localPath(l.code, p));
for (const p of PAGES) {
  for (const mobile of [false, true]) {
    const { page, ctx } = await open(p, { mobile });
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(ov <= 1, "horizontal overflow " + ov + "px on " + p + (mobile ? " (mobile)" : ""));
    if (SHOTS && mobile && ["/", "/app", "/pricing", "/zh-tw/app"].includes(p)) await page.screenshot({ path: SHOTS + "/m" + p.replace(/\//g, "_") + ".png", fullPage: true });
    await ctx.close();
  }
}
console.log("ok   " + PAGES.length + " pages x desktop/mobile: no overflow, no JS errors");

// 2. browser language: zh visitor on / goes to /zh-tw; saved choice wins
{ const { page, ctx } = await open("/", { lang: "zh-TW" }); assert.match(page.url(), /\/zh-tw$/); 
  await page.click(".langmenu summary"); await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click('.langmenu a[data-lang="en"]')]); assert.equal(new URL(page.url()).pathname, "/");
  await page.goto(BASE + "/pricing", { waitUntil: "networkidle0" }); assert.equal(new URL(page.url()).pathname, "/pricing", "explicit English choice is kept");
  await ctx.close(); }
{ const { page, ctx } = await open("/", { lang: "en-US" }); assert.equal(new URL(page.url()).pathname, "/"); await ctx.close(); }
console.log("ok   language auto-detect + switch");

// 3. free flow on mobile: upload real AI image, grid fix, export PNG
const dl = mkdtempSync(join(tmpdir(), "ps-dl-"));
{ const { page, ctx } = await open("/app", { mobile: true, dl });
  await page.waitForFunction(() => /left today/.test(document.getElementById("plan").textContent));
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png"));
  await page.click("#gridfix");
  await page.waitForFunction(() => /Pixel grid found/.test(document.getElementById("gridinfo").textContent), { timeout: 10000 });
  const w = await page.$eval("#out", (c) => c.width); assert.ok(w >= 58 && w <= 64, "demon grid width " + w);
  await page.click("#export"); await page.waitForFunction(() => /Exported/.test(document.getElementById("msg").textContent), { timeout: 10000 });
  assert.ok(await waitFile(dl, /^pixelsnap\.png$/), "PNG downloaded");
  if (SHOTS) await page.screenshot({ path: SHOTS + "/m_app_result.png", fullPage: true });
  // Pro feature on free: palette NES -> 402 message
  await page.select("#palette", "nes"); await new Promise((r) => setTimeout(r, 300)); await page.click("#export");
  await page.waitForFunction(() => /Pro needed/.test(document.getElementById("msg").textContent)); 
  // batch -> 402
  await page.select("#palette", "pico8");
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png"), join(IMG, "bat.png"), join(IMG, "ash.png"));
  await page.waitForFunction(() => !document.getElementById("sheetOpts").hidden);
  await page.click("#export"); await page.waitForFunction(() => /sprite sheet batch/.test(document.getElementById("msg").textContent));
  await ctx.close(); }
console.log("ok   mobile: upload AI image, grid fix 58-64 px, free PNG export, Pro gating messages");

// 4. Pro flow (only when a test key is given): sprite sheet ZIP with Godot + Aseprite + Unity files
if (process.env.PS_TEST_LICENSE) {
  const dl2 = mkdtempSync(join(tmpdir(), "ps-dl-"));
  const { page, ctx } = await open("/app", { dl: dl2 });
  await page.click("details:has(#lic) summary"); await page.type("#lic", process.env.PS_TEST_LICENSE); await page.click("#act");
  await page.waitForFunction(() => /Pro/.test(document.getElementById("plan").textContent) && /activated/.test(document.getElementById("msg").textContent), { timeout: 10000 });
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png"), join(IMG, "bat.png"), join(IMG, "ash.png"));
  await page.click("#gridfix"); await page.waitForFunction(() => !document.getElementById("sheetOpts").hidden);
  await page.select("#palette", "endesga32"); await new Promise((r) => setTimeout(r, 400));
  await page.click("#export"); const z = await waitFile(dl2, /\.zip$/, 15000); assert.ok(z, "zip downloaded");
  const ls = execFileSync("python3", ["-c", "import zipfile,sys,json;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;j=json.loads(z.read('pixelsnap_sheet.json'));t=z.read('pixelsnap_sheet.tres').decode();print(sorted(z.namelist()),len(j['frames']),t.splitlines()[0])", z]).toString().trim();
  assert.match(ls, /IMPORT-UNITY\.txt.*pixelsnap_sheet\.json.*pixelsnap_sheet\.png.*pixelsnap_sheet\.tres.* 3 \[gd_resource type="SpriteFrames"/); console.log("ok   Pro: activate key, sprite sheet ZIP -> " + ls);
  await page.click("#deact"); await ctx.close();
} else console.log("skip Pro flow (no PS_TEST_LICENSE)");
// 5. language auto-detect for every language, language menu, localized tool end to end
for (const [lang, want] of [["ja", "/ja"], ["es-MX", "/es"], ["pt-BR", "/pt-br"], ["de-AT", "/de"], ["zh-TW", "/zh-tw"], ["fr-FR", "/"]]) {
  const { page, ctx } = await open("/", { lang }); assert.equal(new URL(page.url()).pathname, want, "auto-detect " + lang); await ctx.close();
}
{ const { page, ctx } = await open("/image-to-pixel-art", { lang: "ja" }); assert.equal(new URL(page.url()).pathname, "/ja/image-to-pixel-art", "guide redirects where a translation exists"); await ctx.close(); }
{ const { page, ctx } = await open("/pixel-art-converter-for-sprites", { lang: "ja" }); assert.equal(new URL(page.url()).pathname, "/pixel-art-converter-for-sprites", "English-only guide is not redirected"); await ctx.close(); }
{ const { page, ctx } = await open("/pricing", { lang: "de-DE" }); assert.equal(new URL(page.url()).pathname, "/de/pricing"); 
  await page.click(".langmenu summary"); assert.ok(await page.$eval(".langmenu", (d) => d.open), "menu opens");
  const items = await page.$$eval(".langmenu a", (as) => as.map((a) => a.textContent)); assert.deepEqual(items.sort(), ["English", "Español", "Português (Brasil)", "日本語", "繁體中文"].sort());
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click('.langmenu a[data-lang="ja"]')]); assert.equal(new URL(page.url()).pathname, "/ja/pricing");
  assert.equal(await page.evaluate(() => localStorage.getItem("ps_lang")), "ja");
  assert.equal(await page.evaluate(() => localStorage.getItem("ps_lang")), "ja");
  await page.goto(BASE + "/", { waitUntil: "networkidle0" }); assert.equal(new URL(page.url()).pathname, "/ja", "a saved choice redirects the English page");
  await page.goto(BASE + "/pixel-art-converter-for-sprites", { waitUntil: "networkidle0" }); assert.equal(new URL(page.url()).pathname, "/pixel-art-converter-for-sprites", "saved language without a translation of that page: stay");
  await ctx.close(); }
console.log("ok   language auto-detect (ja es pt de zh), menu, saved choice");
{ const checks = { ja: [/無料|プラン/, /ピクセルグリッドを検出/, /書き出しました/, /Proが必要/], es: [/Gratis|plan/i, /Cuadrícula de píxeles encontrada/, /Exportado/, /Se necesita Pro/], "pt-br": [/Grátis|plano/i, /Grade de pixels encontrada/, /Exportado/, /É preciso Pro/], de: [/Gratis|Tarif/, /Pixelraster gefunden/, /Exportiert/, /Pro nötig/] };
  for (const [pre, [planRe, gridRe, okRe, proRe]] of Object.entries(checks)) {
    const d = mkdtempSync(join(tmpdir(), "ps-dl-"));
    const { page, ctx } = await open("/" + pre + "/app", { mobile: true, dl: d, lang: "en-US" });
    await page.waitForFunction((src) => new RegExp(src).test(document.getElementById("plan").textContent), {}, planRe.source);
    assert.ok(!/Loading plan|Cannot reach/.test(await page.$eval("#plan", (e) => e.textContent)), pre + " plan loaded");
    await (await page.$("#file")).uploadFile(join(IMG, "demon.png")); await page.click("#gridfix");
    await page.waitForFunction((src) => new RegExp(src).test(document.getElementById("gridinfo").textContent), { timeout: 10000 }, gridRe.source);
    await page.click("#export"); await page.waitForFunction((src) => new RegExp(src).test(document.getElementById("msg").textContent), { timeout: 10000 }, okRe.source);
    assert.ok(await waitFile(d, /^pixelsnap\.png$/), pre + " PNG downloaded");
    await page.select("#palette", "nes"); await new Promise((r) => setTimeout(r, 300)); await page.click("#export");
    await page.waitForFunction((src) => new RegExp(src).test(document.getElementById("msg").textContent), {}, proRe.source);
    const upg = await page.$eval("#plan a:last-child", (a) => a.getAttribute("href")); assert.equal(upg, "/" + pre + "/pricing", pre + " upgrade link stays in language");
    assert.equal(await page.$eval("#msg a", (a) => a.getAttribute("href")), "/" + pre + "/pricing", pre + " paywall message links to the localized pricing page");
    await ctx.close();
  }
  console.log("ok   localized tool (ja es pt-br de): plan, grid fix, export, Pro gating message, upgrade link"); }

// 6. every preset linked from any guide in any language applies on load, and custom palettes really restrict the output colours
const presets = new Set();
for (const l of LOCALES) for (const p of ["/guides"].concat(Object.keys(GUIDES).map((x) => "/" + x))) {
  const html = renderPage(p, { origin: "http://x", lang: l.code }); if (!html) continue;
  for (const m of html.matchAll(/href="[^"]*\/app\?([^"]+)"/g)) presets.add(m[1].replace(/&amp;/g, "&"));
}
assert.ok(presets.size >= 15, "many distinct presets: " + presets.size);
const hexList = (v) => (v.match(/#?[0-9a-fA-F]{6}/g) || []).map((h) => h.replace("#", "").toLowerCase());
{ const { page, ctx } = await open("/app");
  for (const q of presets) {
    await page.goto(BASE + "/app?" + q, { waitUntil: "networkidle0" });
    const want = new URLSearchParams(q);
    const got = await page.evaluate(() => ({ width: document.getElementById("width").value, wv: document.getElementById("wv").textContent, scale: document.getElementById("scale").value, sv: document.getElementById("sv").textContent, palette: document.getElementById("palette").value, dither: document.getElementById("dither").value, gridfix: document.getElementById("gridfix").checked, outline: document.getElementById("outline").checked, custom: document.getElementById("custom").value, customHidden: document.getElementById("customWrap").hidden }));
    if (want.get("width")) { assert.equal(got.width, want.get("width"), q + " width"); assert.equal(got.wv, want.get("width"), q + " width label"); }
    if (want.get("scale")) { assert.equal(got.scale, want.get("scale"), q + " scale"); assert.equal(got.sv, want.get("scale"), q + " scale label"); }
    if (want.get("palette")) assert.equal(got.palette, want.get("palette"), q + " palette");
    if (want.get("dither")) assert.equal(got.dither, want.get("dither"), q + " dither");
    assert.equal(got.gridfix, want.get("gridfix") === "1", q + " gridfix"); assert.equal(got.outline, want.get("outline") === "1", q + " outline");
    if (want.get("palette") === "custom") { assert.deepEqual(hexList(got.custom), hexList(want.get("custom")), q + " custom list"); assert.equal(got.customHidden, false, q + " custom box visible"); }
  }
  await ctx.close(); }
console.log("ok   " + presets.size + " guide presets apply on load (width, scale, palette, dither, grid fix, outline, custom HEX)");
{ const sw = [...(await import("../src/landing.js")).EXTRA_PALETTES.sweetie16];
  const { page, ctx } = await open("/app?" + GUIDES["sweetie-16-palette-pixel-art"].en.preset);
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png")); await new Promise((r) => setTimeout(r, 800));
  const cols = await page.evaluate(() => { const c = document.getElementById("out"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, set = new Set(); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) set.add(((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]).toString(16).padStart(6, "0")); return [...set]; });
  assert.ok(cols.length >= 3 && cols.every((c) => sw.includes(c)), "Sweetie 16 result only uses its 16 colours: " + cols.join(","));
  await ctx.close(); console.log("ok   Sweetie 16 deep link: output uses only palette colours (" + cols.length + " of 16)"); }
{ const { page, ctx } = await open("/de/photo-to-pixel-art-minecraft", { mobile: true });
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click("a.btn")]);
  assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, "/de/app?width=48&palette=auto8&dither=none&scale=4"); assert.equal(await page.$eval("#width", (e) => e.value), "48");
  assert.match(await page.$eval("#export", (e) => e.textContent), /exportieren/); await ctx.close(); console.log("ok   guide CTA -> localized tool with preset"); }

// 7. phones: language menu stays on screen and nothing overflows at 320 / 375 / 414 px, in every locale (SKIP_PHONES=1 skips it, e.g. against the live site to avoid hammering it)
if (!process.env.SKIP_PHONES) {
  const pagesFor = (l) => [localPath(l.code, "/"), localPath(l.code, "/app"), localPath(l.code, "/pricing"), localPath(l.code, "/guides"), localPath(l.code, "/photo-to-cross-stitch-pixel-pattern")];
  let n = 0;
  for (const w of [320, 375, 414]) for (const l of LOCALES) for (const p of pagesFor(l)) {
    const { page, ctx } = await open(p, { width: w, seed: { ps_lang: l.code } });
    assert.equal(new URL(page.url()).pathname, p, "stayed on " + p);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(ov <= 1, "horizontal overflow " + ov + "px on " + p + " at " + w);
    await page.click(".langmenu summary");
    const box = await page.$$eval(".langmenu li a", (as) => as.map((a) => { const r = a.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, t: a.textContent, vis: getComputedStyle(a).visibility }; }));
    assert.equal(box.length, 5, "5 other languages on " + p);
    for (const b of box) assert.ok(b.l >= 0 && b.r <= w && b.w > 40 && b.vis === "visible", "menu item '" + b.t + "' on screen at " + w + " on " + p + " (" + Math.round(b.l) + ".." + Math.round(b.r) + ")");
    assert.deepEqual(box.map((b) => b.t).sort(), LOCALES.filter((x) => x.code !== l.code).map((x) => x.name).sort(), "menu labels intact on " + p);
    const ov2 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); assert.ok(ov2 <= 1, "open menu does not widen the page: " + p + " at " + w);
    n++; await ctx.close();
  }
  console.log("ok   phones 320/375/414: " + n + " page x width x locale checks, language menu fully on screen, no overflow");
}

// 8. saved language redirects; post-checkout page follows it and keeps the query string
{
  let c = await open("/pricing", { seed: { ps_lang: "de" } }); assert.equal(new URL(c.page.url()).pathname, "/de/pricing"); await c.ctx.close();
  c = await open("/success?checkout_id=abc123", { seed: { ps_lang: "ja" } }); assert.equal(new URL(c.page.url()).pathname + new URL(c.page.url()).search, "/ja/success?checkout_id=abc123", "success follows saved language, keeps checkout_id");
  assert.match(await c.page.$eval("h1", (e) => e.textContent), /ご購入/); assert.ok(await c.page.$eval('meta[name="robots"]', (m) => /noindex/.test(m.content))); await c.ctx.close();
  c = await open("/success?checkout_id=abc123", { lang: "es-ES" }); assert.equal(new URL(c.page.url()).pathname, "/es/success", "browser language on first visit"); await c.ctx.close();
  c = await open("/success?checkout_id=abc123", { lang: "ja", seed: { ps_lang: "en" } }); assert.equal(new URL(c.page.url()).pathname, "/success", "saved English is honoured"); await c.ctx.close();
  c = await open("/", { lang: "zh-CN" }); assert.equal(new URL(c.page.url()).pathname, "/", "Simplified Chinese is not redirected to Traditional"); await c.ctx.close();
  c = await open("/", { lang: "zh-HK" }); assert.equal(new URL(c.page.url()).pathname, "/zh-tw", "Hong Kong Chinese is"); await c.ctx.close();
  c = await open("/ja/", { lang: "en-US" }); assert.equal(new URL(c.page.url()).pathname, "/ja", "trailing slash is redirected by the server"); await c.ctx.close();
  console.log("ok   saved language redirect, /success in the visitor's language with checkout_id kept, zh-Hans not redirected, trailing slash 301");
}

// 9. free limit is on output WIDTH: a 3:4 portrait at width 56 (56x75) exports; width 70 is refused with the real reason and a pricing link
{
  const dlp = mkdtempSync(join(tmpdir(), "ps-dl-"));
  const { page, ctx } = await open("/app", { dl: dlp });
  await page.waitForFunction(() => /left today/.test(document.getElementById("plan").textContent));
  await page.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 300; c.height = 400; const x = c.getContext("2d");
    for (let i = 0; i < 40; i++) { x.fillStyle = "hsl(" + (i * 37 % 360) + ",70%," + (30 + i % 4 * 12) + "%)"; x.fillRect((i % 6) * 50, Math.floor(i / 6) * 60, 50, 60); }
    const b = await new Promise((r) => c.toBlob(r)); const dt = new DataTransfer(); dt.items.add(new File([b], "portrait.png", { type: "image/png" }));
    const f = document.getElementById("file"); f.files = dt.files; f.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const setW = (v) => page.$eval("#width", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, v);
  await page.waitForFunction(() => document.getElementById("out").width > 0);
  await setW(56); await new Promise((r) => setTimeout(r, 600));
  const dim = await page.$eval("#out", (c) => [c.width, c.height]); assert.deepEqual(dim, [56, 75], "portrait output is 56x75: " + dim);
  await page.click("#export"); await page.waitForFunction(() => /Exported/.test(document.getElementById("msg").textContent), { timeout: 10000 });
  assert.ok(await waitFile(dlp, /^pixelsnap\.png$/), "56x75 portrait downloaded for free");
  await setW(70); await new Promise((r) => setTimeout(r, 600)); await page.click("#export");
  await page.waitForFunction(() => /Pro needed/.test(document.getElementById("msg").textContent), { timeout: 10000 });
  const m = await page.$eval("#msg", (e) => e.textContent); assert.match(m, /output width over 64 px \(yours: 70 px\)/, m);
  assert.equal(await page.$eval("#msg a", (a) => a.getAttribute("href")), "/pricing", "paywall message links to pricing");
  await ctx.close();
  console.log("ok   free limit is on width: 56x75 portrait exports, width 70 shows the real reason + pricing link");
}

// 10. reset time is shown in the visitor's time zone; Pro-preset guide CTAs say so
{
  let c = await open("/pricing", { tz: "Asia/Taipei" });
  let t = await c.page.$eval(".reset-utc", (e) => e.textContent); assert.match(t, /08:00/, "Taipei: " + t); assert.ok(!/Taiwan/.test(t)); await c.ctx.close();
  c = await open("/ja/pricing", { tz: "America/Los_Angeles" });
  t = await c.page.$eval(".reset-utc", (e) => e.textContent); assert.match(t, /16:00|午後4:00|4:00/, "Los Angeles (UTC-8): " + t); assert.ok(!/UTC にリセット|\{time\}/.test(t)); await c.ctx.close();
  c = await open("/cga-palette-pixel-art", { lang: "en-US" });
  assert.match(await c.page.$eval(".ctabox small", (e) => e.textContent), /Preview free · export needs Pro/); await c.ctx.close();
  c = await open("/image-to-8-bit", { lang: "en-US" });
  assert.match(await c.page.$eval(".ctabox small", (e) => e.textContent), /Free in your browser/); await c.ctx.close();
  console.log("ok   reset time in local time zone (Asia/Taipei, America/Los_Angeles); Pro-preset CTA label");
}
await browser.close();
if (errors.length) { console.log("JS errors:\n" + errors.join("\n")); process.exit(1); }
console.log("ui tests passed");
