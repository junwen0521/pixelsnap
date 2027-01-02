// Browser test with headless Chrome (puppeteer-core): desktop + mobile, upload, grid fix, export, gating, language.
// BASE_URL=http://127.0.0.1:8799 CHROME=/usr/bin/google-chrome IMG_DIR=/path/with/demon.png [PS_TEST_LICENSE=...] node tests/ui.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, existsSync, writeFileSync, unlinkSync } from "node:fs";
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
  globalThis.__pro = { page, ctx, d: dl2 }; // 4b below reuses this activated browser (a key may be used on 6 browsers a day)
} else console.log("skip Pro flow (no PS_TEST_LICENSE)");

// 4b. Pro: every export format downloads and the files validate (only with a test key)
if (process.env.PS_TEST_LICENSE) {
  const { page, ctx, d } = globalThis.__pro;
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png")); await page.click("#gridfix");
  await page.waitForFunction(() => document.getElementById("out").width > 0 && /Pixel grid found/.test(document.getElementById("gridinfo").textContent), { timeout: 10000 });
  await page.select("#palette", "pico8"); await new Promise((r) => setTimeout(r, 500));
  assert.equal(await page.$eval("#fmtUp", (a) => a.hidden), true, "Pro users do not see the upgrade link");
  const meta = await page.evaluate(() => { const c = document.getElementById("out"), x = c.getContext("2d").getImageData(0, 0, c.width, c.height); let s = ""; const u = x.data; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode.apply(null, u.subarray(i, i + 4096)); return { w: c.width, h: c.height, rgba: btoa(s) }; });
  writeFileSync(join(d, "meta.json"), JSON.stringify({ ui: meta }));
  const names = { svg: "pixelsnap.svg", indexed: "pixelsnap_indexed.png", palette: "pixelsnap_palette.zip", stitch: "pixelsnap_cross-stitch_chart.pdf", bead: "pixelsnap_bead_chart.pdf", csv: "pixelsnap_colours.csv" };
  for (const [f, name] of Object.entries(names)) {
    await page.select("#format", f); await new Promise((r) => setTimeout(r, 200)); await page.click("#export");
    assert.ok(await waitFile(d, new RegExp("^" + name.replace(/\./g, "\\.") + "$"), 15000), f + " downloaded as " + name);
    await page.waitForFunction(() => /Exported/.test(document.getElementById("msg").textContent), { timeout: 10000 }); await page.evaluate(() => { document.getElementById("msg").textContent = ""; });
  }
  const py = String.raw`
import json, sys, re, csv, zipfile, subprocess, base64, xml.etree.ElementTree as ET
from PIL import Image
d = sys.argv[1]; m = json.load(open(d + "/meta.json"))["ui"]; w, h = m["w"], m["h"]
raw = base64.b64decode(m["rgba"]); px = {(i % w, i // w): tuple(raw[i*4:i*4+4]) for i in range(w*h)}
opaque = {k: v[:3] for k, v in px.items() if v[3] >= 128}
root = ET.parse(d + "/pixelsnap.svg").getroot(); assert root.get("viewBox") == f"0 0 {w} {h}"
got = {}
for p in root.iter("{http://www.w3.org/2000/svg}path"):
    f = p.get("fill"); rgb = tuple(int(f[i:i+2], 16) for i in (1, 3, 5)); t = re.findall(r"[Mhvz]|-?\d+", p.get("d")); i = 0
    while i < len(t):
        x, y = int(t[i+1]), int(t[i+2]); i += 3; wd = ht = None
        while i < len(t) and t[i] != "M":
            if t[i] == "h": wd = abs(int(t[i+1])) if wd is None else wd; i += 2
            elif t[i] == "v": ht = int(t[i+1]) if ht is None else ht; i += 2
            else: i += 1
        for yy in range(y, y + ht):
            for xx in range(x, x + wd): got[(xx, yy)] = rgb
assert got == opaque, "svg differs from the preview"
im = Image.open(d + "/pixelsnap_indexed.png"); assert im.mode == "P" and im.size == (w, h), (im.mode, im.size)
rgba = im.convert("RGBA")
for k, v in px.items():
    r = rgba.getpixel(k)
    assert (r[:3] == v[:3] and r[3] == 255) if v[3] >= 128 else r[3] == 0, k
z = zipfile.ZipFile(d + "/pixelsnap_palette.zip"); assert z.testzip() is None and sorted(z.namelist()) == ["pixelsnap_palette.gpl", "pixelsnap_palette.hex", "pixelsnap_palette.pal"], z.namelist()
hexes = z.read("pixelsnap_palette.hex").decode().split(); assert len(hexes) == 16 and hexes[0] == "000000", "pico-8 palette keeps its 16 colours in order: " + str(hexes)
assert z.read("pixelsnap_palette.gpl").decode().startswith("GIMP Palette") and z.read("pixelsnap_palette.pal").decode().startswith("JASC-PAL")
rows = list(csv.DictReader(open(d + "/pixelsnap_colours.csv", newline="", encoding="utf-8-sig"))); assert int(rows[-1]["count"]) == len(opaque) and rows[-1]["symbol"] == "total"
for f, word in (("pixelsnap_cross-stitch_chart.pdf", "stitches in total"), ("pixelsnap_bead_chart.pdf", "beads in total")):
    info = subprocess.run(["pdfinfo", d + "/" + f], capture_output=True, text=True).stdout; assert int(re.search(r"Pages:\s+(\d+)", info).group(1)) >= 2, info
    txt = subprocess.run(["pdftotext", "-layout", d + "/" + f, "-"], capture_output=True, text=True).stdout; assert f"{len(opaque)} {word}" in txt, word
print("downloads-ok", w, h, len(opaque))
`;
  let out; try { out = execFileSync("python3", ["-c", py, d]).toString().trim(); } catch (e) { throw new Error("download validation: " + e.stderr.toString().slice(-600)); } assert.match(out, /downloads-ok/);
  // ja / zh: the chart PDFs carry real CJK labels (drawn from glyph outlines), are valid, and the ?format= deep link preselects the format
  for (const [pre, titleRe, listRe] of [["/ja", /クロスステッチ図案/, /図案|クロス/], ["/zh-tw", /十字繡圖紙/, /圖紙|十字繡/]]) {
    for (const f of readdirSync(d)) if (/cross-stitch_chart/.test(f)) unlinkSync(join(d, f));
    await page.goto(BASE + pre + "/app?format=stitch&palette=pico8", { waitUntil: "networkidle0" });
    await (await page.$("#file")).uploadFile(join(IMG, "demon.png"));
    await page.waitForFunction(() => document.getElementById("out").width > 0, { timeout: 10000 });
    assert.equal(await page.$eval("#format", (e) => e.value), "stitch", pre + " deep link picks the format");
    assert.match(await page.$eval("#export", (e) => e.textContent), /PDF/, pre + " button names the PDF");
    await page.click("#export");
    const f = await waitFile(d, /^pixelsnap_cross-stitch_chart\.pdf$/, 20000); assert.ok(f, pre + " chart downloaded");
    const info = execFileSync("pdfinfo", [f]).toString(); assert.match(info, titleRe, pre + " PDF title"); assert.ok(+/Pages:\s+(\d+)/.exec(info)[1] >= 2);
    const txt = execFileSync("pdftotext", ["-layout", f, "-"]).toString(); assert.ok(!/Cross-stitch pattern|Colour legend/.test(txt), pre + " labels are not the English ones");
    execFileSync("pdftoppm", ["-r", "40", "-f", "1", "-l", "1", "-png", f, join(d, "cjk" + pre.replace("/", ""))]);
    const dark = execFileSync("python3", ["-c", "import sys,glob;from PIL import Image;f=sorted(glob.glob(sys.argv[1]+'/cjk" + pre.replace("/", "") + "-*.png'))[0];im=Image.open(f).convert('L');W,H=im.size;print(sum(1 for y in range(int(H*.03),int(H*.15)) for x in range(W) if im.getpixel((x,y))<110))", d]).toString();
    assert.ok(+dark > 60, pre + " title area is drawn: " + dark);
    await page.waitForFunction(() => /^(Exported|已匯出|エクスポート|書き出しました)/.test(document.getElementById("msg").textContent) || document.getElementById("msg").textContent.length > 0, { timeout: 10000 });
  }
  // one image only for the non-PNG formats
  await page.goto(BASE + "/app", { waitUntil: "networkidle0" });
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png"), join(IMG, "bat.png"));
  await page.waitForFunction(() => !document.getElementById("sheetOpts").hidden); await page.select("#format", "svg"); await page.click("#export");
  await page.waitForFunction(() => /single image|只選一張|只选一张|1 枚|una sola imagen|uma única imagem|ein einzelnes Bild/i.test(document.getElementById("msg").textContent), { timeout: 5000 }); // the saved language may redirect /app to /zh-tw/app
  await page.$eval("#deact", (e) => { const d = e.closest("details"); if (d) d.open = true; e.click(); }); await ctx.close();
  console.log("ok   Pro: SVG, indexed PNG, palette ZIP, stitch + bead PDF and colour CSV download and validate against the preview (" + out + ")");
}
// 5. language auto-detect for every language, language menu, localized tool end to end
for (const [lang, want] of [["ja", "/ja"], ["es-MX", "/es"], ["pt-BR", "/pt-br"], ["de-AT", "/de"], ["zh-TW", "/zh-tw"], ["fr-FR", "/"]]) {
  const { page, ctx } = await open("/", { lang }); assert.equal(new URL(page.url()).pathname, want, "auto-detect " + lang); await ctx.close();
}
{ const { page, ctx } = await open("/image-to-pixel-art", { lang: "ja" }); assert.equal(new URL(page.url()).pathname, "/ja/image-to-pixel-art", "guide redirects where a translation exists"); await ctx.close(); }
{ const { page, ctx } = await open("/pixel-art-converter-for-sprites", { lang: "ja" }); assert.equal(new URL(page.url()).pathname, "/pixel-art-converter-for-sprites", "English-only guide is not redirected"); await ctx.close(); }
{ const { page, ctx } = await open("/pricing", { lang: "de-DE" }); assert.equal(new URL(page.url()).pathname, "/de/pricing"); 
  await page.click(".langmenu summary"); assert.ok(await page.$eval(".langmenu", (d) => d.open), "menu opens");
  const items = await page.$$eval(".langmenu a", (as) => as.map((a) => a.textContent)); assert.deepEqual(items.sort(), ["English", "Español", "Português (Brasil)", "日本語", "简体中文", "繁體中文"].sort());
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
  // custom palettes are Pro: as a free browser the preview is watermarked (extra shades), so check the palette with the Pro test key when available
  const { page, ctx } = await open("/app?" + GUIDES["sweetie-16-palette-pixel-art"].en.preset, { seed: process.env.PS_TEST_LICENSE ? { ps_license: process.env.PS_TEST_LICENSE } : null });
  if (process.env.PS_TEST_LICENSE) await page.waitForFunction(() => /Plan: Pro/.test(document.getElementById("plan").textContent), { timeout: 10000 });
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
    assert.equal(box.length, 6, "6 other languages (incl. 简体中文) on " + p);
    for (const b of box) assert.ok(b.l >= 0 && b.r <= w && b.w > 40 && b.vis === "visible", "menu item '" + b.t + "' on screen at " + w + " on " + p + " (" + Math.round(b.l) + ".." + Math.round(b.r) + ")");
    assert.deepEqual(box.map((b) => b.t).sort(), LOCALES.filter((x) => x.code !== l.code).map((x) => x.name).concat(["简体中文"]).sort(), "menu labels intact on " + p);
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
  c = await open("/", { lang: "zh-CN" }); assert.equal(new URL(c.page.url()).pathname, "/zh-cn", "Simplified Chinese browser goes to /zh-cn (not Traditional)"); await c.ctx.close();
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

// 11. export formats: free users see what they would get (localized) and are refused on the server without using quota
{
  const L = [["", /Export format/, /Included with Pro/, /Your image would give/, /Export SVG/], ["ja", /書き出し形式/, /Proに含まれます/, /この画像の場合/, /SVGを書き出し/], ["es", /Formato de exportación/, /Incluido en Pro/, /Con tu imagen obtendrías/, /Exportar SVG/], ["pt-br", /Formato de exportação/, /Incluído no Pro/, /Com a sua imagem/, /Exportar SVG/], ["de", /Exportformat/, /In Pro enthalten/, /Dein Bild ergibt/, /SVG exportieren/], ["zh-tw", /匯出格式/, /Pro 專屬功能/, /你的圖片會得到/, /匯出 SVG/]];
  for (const [pre, labelRe, upRe, previewRe, btnRe] of L) {
    const base = pre ? "/" + pre : "";
    const { page, ctx } = await open(base + "/app", { mobile: true, lang: "en-US" });
    await page.waitForFunction(() => /\d/.test(document.getElementById("plan").textContent) && !/Loading|讀取|読み込|Cargando|Carregando|Lade/.test(document.getElementById("plan").textContent));
    assert.match(await page.$eval('label:has(#format)', (e) => e.textContent), labelRe, pre + " format label");
    const opts = await page.$$eval("#format option", (os) => os.map((o) => [o.value, o.textContent, o.getAttribute("data-desc")]));
    assert.deepEqual(opts.map((o) => o[0]), ["png", "svg", "indexed", "palette", "stitch", "bead", "csv"], pre + " formats");
    assert.equal(new Set(opts.map((o) => o[1])).size, 7, pre + " distinct option labels"); for (const o of opts) assert.ok(o[2] && o[2].length > 15 && !/undefined|\{|\[object/.test(o[1] + o[2]), pre + " option text " + o[0]);
    if (pre) { const en = L[0] && opts; void en; }
    await (await page.$("#file")).uploadFile(join(IMG, "demon.png")); await page.click("#gridfix");
    await page.waitForFunction(() => document.getElementById("out").width > 0 && /\d/.test(document.getElementById("gridinfo").textContent), { timeout: 10000 });
    assert.equal(await page.$eval("#fmtUp", (a) => a.hidden), true, "no upgrade link while PNG is selected");
    const left = () => page.$eval("#plan", (e) => (e.textContent.match(/\d+/) || [""])[0]);
    const before = await left();
    for (const f of ["svg", "indexed", "palette", "stitch", "bead", "csv"]) {
      await page.select("#format", f); await new Promise((r) => setTimeout(r, 150));
      const hint = await page.$eval("#fmtHint", (e) => e.textContent); assert.match(hint, previewRe, pre + " " + f + " preview: " + hint); assert.ok(hint.length > 30, pre + " " + f + " description shown");
      assert.equal(await page.$eval("#fmtUp", (a) => a.hidden), false, "upgrade link shown for " + f);
      assert.match(await page.$eval("#fmtUp", (a) => a.textContent), upRe, pre + " upgrade link text");
      assert.equal(await page.$eval("#fmtUp", (a) => a.getAttribute("href")), base + "/pricing", pre + " upgrade link goes to localized pricing");
      if (f === "svg") assert.match(await page.$eval("#export", (e) => e.textContent), btnRe, pre + " button label");
    }
    const SELL = { svg: /SVG/, stitch: /cross-stitch|十字繡|クロスステッチ|punto de cruz|ponto cruz|Kreuzstich/, csv: /CSV/ };
    for (const f of ["svg", "stitch", "csv"]) {
      await page.select("#format", f); await page.click("#export");
      await page.waitForFunction(() => document.querySelector("#msg a"), { timeout: 10000 });
      assert.equal(await page.$eval("#msg a", (a) => a.getAttribute("href")), base + "/pricing", pre + " " + f + " refusal links to pricing");
      const m = await page.$eval("#msg", (e) => e.textContent);
      assert.ok(!m.includes("undefined"));
      assert.match(m, /PNG is free|PNG 免費|PNGは無料|El PNG es gratis|O PNG é grátis|PNG ist kostenlos/, pre + " " + f + " refusal says PNG is free: " + m);
      assert.match(m, SELL[f], pre + " " + f + " refusal names the paid feature: " + m);
      assert.doesNotMatch(m, /change the settings|改用免費設定|設定を変え|cambia los ajustes|altere os ajustes|Einstellungen ändern/i, pre + " no misleading 'free settings' advice");
      await page.evaluate(() => { document.getElementById("msg").textContent = ""; });
    }
    // switching back to PNG restores the PNG label (it must not keep the last format's name)
    await page.select("#format", "png"); await new Promise((r) => setTimeout(r, 100));
    const png = await page.$eval("#export", (e) => e.textContent); assert.match(png, /PNG/); assert.doesNotMatch(png, btnRe, pre + " button label resets to PNG: " + png);
    assert.equal(await page.$eval("#fmtUp", (a) => a.hidden), true);
    await new Promise((r) => setTimeout(r, 400)); await page.reload({ waitUntil: "networkidle0" });
    await page.waitForFunction(() => /\d/.test(document.getElementById("plan").textContent));
    assert.equal(await left(), before, pre + " refused format exports do not use the free daily quota");
    await ctx.close();
  }
  // deep links from the guides preselect the format; unknown values are ignored; the bead width tip appears for a width that leaves a small partial board
  for (const [q, want, btn] of [["?format=bead&width=29", "bead", /PDF/], ["?format=stitch", "stitch", /PDF/], ["?format=gpl", "palette", /GPL/], ["?format=csv", "csv", /CSV/], ["?format=nope", "png", /PNG/]]) {
    const { page, ctx } = await open("/app" + q, {}); assert.equal(await page.$eval("#format", (e) => e.value), want, q); assert.match(await page.$eval("#export", (e) => e.textContent), btn, q); await ctx.close();
  }
  for (const [pre, tipRe] of [["", /Tip: a width of 58 px/], ["/ja", /ヒント：幅を58px/], ["/es", /Consejo: con un ancho de 58 px/], ["/pt-br", /Dica: com 58 px/], ["/de", /Tipp: Bei 58 px/], ["/zh-tw", /提示：寬度 58 px/]]) {
    const { page, ctx } = await open(pre + "/app?format=bead", {});
    await (await page.$("#file")).uploadFile(join(IMG, "demon.png"));
    await page.waitForFunction(() => document.getElementById("out").width > 0, { timeout: 10000 });
    await page.$eval("#width", (e) => { e.value = 60; e.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.waitForFunction(() => document.getElementById("out").width === 60, { timeout: 10000 });
    assert.match(await page.$eval("#fmtHint", (e) => e.textContent), tipRe, pre + " bead tip");
    await page.$eval("#width", (e) => { e.value = 58; e.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.waitForFunction(() => document.getElementById("out").width === 58, { timeout: 10000 });
    assert.doesNotMatch(await page.$eval("#fmtHint", (e) => e.textContent), /Tip|ヒント|Consejo|Dica|Tipp|提示/, pre + " no tip when the width fits");
    await ctx.close();
  }
  console.log("ok   export formats (6 locales): select + localized descriptions + live preview + upgrade link to localized pricing; free users refused on the server, quota untouched");
}
await browser.close();
if (errors.length) { console.log("JS errors:\n" + errors.join("\n")); process.exit(1); }
console.log("ui tests passed");
