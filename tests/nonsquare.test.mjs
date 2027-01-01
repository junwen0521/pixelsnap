// Non-square pixel grid + background-removal strength controls.
// BASE_URL=http://127.0.0.1:8795 node tests/nonsquare.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8795";
const dir = mkdtempSync(join(tmpdir(), "ps-ns-"));
const py = (code, ...args) => execFileSync("python3", ["-c", code, ...args]).toString();
// square source 64x64: opaque red block filling the whole image (so padding is easy to see)
const square = join(dir, "square.png");
py(["from PIL import Image", "im = Image.new('RGBA', (64, 64), (200, 40, 40, 255))", "im.save(" + JSON.stringify(square) + ")"].join("\n"));
// wide source 128x64 with a dark marker row at the very bottom, for bottom anchoring
const wide = join(dir, "wide.png");
py(["from PIL import Image", "im = Image.new('RGBA', (128, 64), (40, 160, 60, 255))",
  "[im.putpixel((x, 63), (10, 10, 10, 255)) for x in range(128)]", "im.save(" + JSON.stringify(wide) + ")"].join("\n"));
// semi-transparent source
const semi = join(dir, "semi.png");
py(["from PIL import Image", "im = Image.new('RGBA', (32, 32), (240, 240, 240, 255))",
  "for y in range(8, 24):",
  "    for x in range(4, 28):",
  "        if x < 16: im.putpixel((x, y), (30, 60, 200, 90))",
  "        else: im.putpixel((x, y), (30, 60, 200, 200))",
  "im.save(" + JSON.stringify(semi) + ")"].join("\n"));
// sprite with checkerboard background, light halo ring and a beige patch, for strength sliders
const sprite = join(dir, "sprite.png");
py(["from PIL import Image", "im = Image.new('RGBA', (64, 64))",
  "for y in range(64):",
  "    for x in range(64):",
  "        c = (244, 244, 244, 255) if ((x // 8) + (y // 8)) % 2 == 0 else (236, 236, 236, 255)",
  "        if 14 <= x < 50 and 14 <= y < 50: c = (200, 200, 200, 255)",
  "        if 18 <= x < 46 and 18 <= y < 46: c = (60, 50, 55, 255)",
  "        if 26 <= x < 38 and 26 <= y < 38: c = (232, 214, 180, 255)",
  "        im.putpixel((x, y), c)",
  "im.save(" + JSON.stringify(sprite) + ")"].join("\n"));

const info = (path) => JSON.parse(py([
  "import json, sys", "from PIL import Image", "im = Image.open(sys.argv[1]).convert('RGBA')",
  "px = list(im.getdata())",
  "print(json.dumps({'w': im.width, 'h': im.height, 'transparent': sum(1 for p in px if p[3] == 0), 'semi': sum(1 for p in px if 0 < p[3] < 255), 'opaque': sum(1 for p in px if p[3] == 255)}))",
].join("\n"), path));
const pixel = (path, x, y) => JSON.parse(py("import json, sys\nfrom PIL import Image\nprint(json.dumps(Image.open(sys.argv[1]).convert('RGBA').getpixel((int(sys.argv[2]), int(sys.argv[3])))))", path, String(x), String(y)));
const rowsWithOpaque = (path) => JSON.parse(py([
  "import json, sys", "from PIL import Image", "im = Image.open(sys.argv[1]).convert('RGBA')",
  "rows = [y for y in range(im.height) if any(im.getpixel((x, y))[3] for x in range(im.width))]",
  "cols = [x for x in range(im.width) if any(im.getpixel((x, y))[3] for y in range(im.height))]",
  "print(json.dumps({'top': rows[0] if rows else None, 'bottom': rows[-1] if rows else None, 'left': cols[0] if cols else None, 'right': cols[-1] if cols else None}))",
].join("\n"), path));

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
async function open(path, dl) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(path + ": " + e.message));
  await page.setViewport({ width: 1280, height: 1100 });
  if (dl) { const s = await page.createCDPSession(); await s.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl, browserContextId: ctx.id, eventsEnabled: true }); }
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.getElementById("plan").textContent.length > 3 && !/Loading|讀取方案中|读取方案中/.test(document.getElementById("plan").textContent));
  return { page, ctx };
}
const waitFile = async (d, ms = 10000) => { const t = Date.now(); while (Date.now() - t < ms) { const f = readdirSync(d).find((x) => /\.(png|zip)$/.test(x) && !/crdownload$/.test(x)); if (f) return join(d, f); await new Promise((r) => setTimeout(r, 200)); } return null; };
async function upload(page, file) {
  const input = await page.$("#file"); await input.uploadFile(file);
  await page.waitForFunction(() => !document.getElementById("export").disabled && document.getElementById("dim").textContent.length > 0);
  await new Promise((r) => setTimeout(r, 500));
}
async function exportFile(page, dl) {
  for (const f of readdirSync(dl)) execFileSync("rm", ["-f", join(dl, f)]);
  await page.click("#export");
  const f = await waitFile(dl); assert.ok(f, "download missing: " + await page.$eval("#msg", (e) => e.textContent));
  await new Promise((r) => setTimeout(r, 300));
  return f;
}
const setRange = (page, id, v) => page.$eval("#" + id, (e, v) => { e.value = String(v); e.dispatchEvent(new Event("input", { bubbles: true })); }, v);
const settle = () => new Promise((r) => setTimeout(r, 500));
const dl = () => mkdtempSync(join(tmpdir(), "ps-nsdl-"));

// ---- controls exist, locked by default ----
{
  const { page, ctx } = await open("/zh-tw/app");
  assert.equal(await page.$eval("#lockAspect", (e) => e.checked), true, "aspect ratio locked by default");
  assert.equal(await page.$eval("#height", (e) => e.disabled), true, "height disabled while locked");
  const txt = await page.$eval("aside.panel", (e) => e.textContent);
  for (const s of ["像素高度", "鎖定長寬比", "完整放入", "拉伸", "裁切", "底部置中", "32×64", "64×96", "去背強度", "毛邊清除強度", "邊緣內縮", "透明度門檻"]) assert.ok(txt.includes(s), "zh-TW label missing: " + s);
  assert.equal(await page.$eval("#bgTol", (e) => e.max), "100");
  await ctx.close();
  const cn = await open("/zh-cn/app");
  const ct = await cn.page.$eval("aside.panel", (e) => e.textContent);
  for (const s of ["像素高度", "锁定长宽比", "底部置中", "去背强度", "毛边清除强度"]) assert.ok(ct.includes(s), "zh-CN label missing: " + s);
  assert.ok(!ct.includes("鎖定"), "zh-CN converted to simplified");
  await cn.ctx.close();
  for (const [path, words] of [["/app", ["Pixel height", "Lock aspect ratio", "Bottom center", "Removal strength", "Halo cleanup strength", "Edge shrink"]], ["/ja/app", ["ピクセルの高さ", "縦横比を固定"]], ["/de/app", ["Pixelhöhe", "Seitenverhältnis sperren"]]]) {
    const o = await open(path); const t2 = await o.page.$eval("aside.panel", (e) => e.textContent);
    for (const s of words) assert.ok(t2.includes(s), path + " label missing: " + s);
    await o.ctx.close();
  }
  console.log("ok   controls present, locked by default, labels in zh-TW / zh-CN / en / ja / de");
}

// ---- locked: square behaves as before ----
{
  const d = dl(); const { page, ctx } = await open("/app", d);
  await page.click("#widthPresets [data-width='32']:not([data-h='64'])");
  await upload(page, wide);
  assert.equal(await page.$eval("#dim", (e) => e.textContent), "32×16", "locked: height follows source aspect");
  const f = await exportFile(page, d); const i = info(f);
  assert.equal(i.w, 32); assert.equal(i.h, 16);
  await page.click("#widthPresets [data-width='32'][data-h='32']");
  await settle();
  const sq = info(await exportFile(page, d));
  assert.equal(sq.w, 32); assert.equal(sq.h, 16);
  console.log("ok   locked aspect ratio keeps the old behaviour (32 wide -> 32×16 for a 2:1 source)");
  await ctx.close();
}

// ---- 32×64 preset: exact size, contain padding, bottom anchor ----
{
  const d = dl(); const { page, ctx } = await open("/zh-tw/app", d);
  await upload(page, square);
  await page.click("#widthPresets [data-width='32'][data-h='64']");
  await settle();
  assert.equal(await page.$eval("#lockAspect", (e) => e.checked), false, "non-square preset unlocks");
  assert.equal(await page.$eval("#height", (e) => e.disabled), false);
  assert.equal(await page.$eval("#dim", (e) => e.textContent), "32×64");
  assert.match(await page.$eval("#outSize", (e) => e.textContent), /下載尺寸：32×64 px（×1/);
  const f = await exportFile(page, d); const i = info(f);
  assert.equal(i.w, 32); assert.equal(i.h, 64, "32×64 export is 32×64");
  const b = rowsWithOpaque(f);
  assert.equal(i.transparent, 32 * 32, "contain: half the canvas is transparent padding");
  assert.deepEqual([b.top, b.bottom], [16, 47], "contain is vertically centred: " + JSON.stringify(b));
  assert.equal(pixel(f, 0, 0)[3], 0); assert.equal(pixel(f, 16, 32)[3], 255);
  console.log("ok   32×64 preset exports 32×64 PNG, contain mode centred with transparent padding", JSON.stringify(b));

  await page.select("#anchorMode", "bottom"); await settle();
  const fb = await exportFile(page, d); const bb = rowsWithOpaque(fb);
  assert.deepEqual([bb.top, bb.bottom], [32, 63], "bottom-center anchor puts the image on the bottom edge: " + JSON.stringify(bb));
  assert.equal(info(fb).transparent, 32 * 32);
  console.log("ok   bottom-center anchoring", JSON.stringify(bb));

  await page.select("#fitMode", "stretch"); await settle();
  const fs = await exportFile(page, d); const is = info(fs);
  assert.equal(is.w, 32); assert.equal(is.h, 64); assert.equal(is.transparent, 0, "stretch fills the canvas");
  console.log("ok   stretch fills 32×64 with no padding");

  await page.click("#scalePresets [data-scale='4']"); await settle();
  assert.match(await page.$eval("#outSize", (e) => e.textContent), /128×256 px（×4/);
  const f4 = await exportFile(page, d); const i4 = info(f4);
  assert.equal(i4.w, 128); assert.equal(i4.h, 256);
  console.log("ok   ×4 of 32×64 is 128×256");
  await page.click("#scalePresets [data-scale='1']");
  await ctx.close();
}

// ---- 64×96 with a wide source: contain, crop ----
{
  const d = dl(); const { page, ctx } = await open("/app", d);
  await upload(page, wide);
  await page.click("#widthPresets [data-width='64'][data-h='96']"); await settle();
  const f = await exportFile(page, d); const i = info(f); const b = rowsWithOpaque(f);
  assert.equal(i.w, 64); assert.equal(i.h, 96);
  assert.deepEqual([b.top, b.bottom], [32, 63], "wide source contained: 64×32 picture centred in 64×96: " + JSON.stringify(b));
  await page.select("#anchorMode", "bottom"); await settle();
  const bb = rowsWithOpaque(await exportFile(page, d));
  assert.deepEqual([bb.top, bb.bottom], [64, 95], "bottom anchored wide source: " + JSON.stringify(bb));
  await page.select("#fitMode", "cover"); await settle();
  const fc = await exportFile(page, d); const ic = info(fc);
  assert.equal(ic.w, 64); assert.equal(ic.h, 96); assert.equal(ic.transparent, 0, "crop fills the canvas");
  console.log("ok   64×96 preset: contain, bottom anchor, crop", JSON.stringify({ b, bb }));
  // manual height entry
  await page.$eval("#heightInput", (e) => { e.value = "80"; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); });
  await settle();
  const fm = info(await exportFile(page, d));
  assert.equal(fm.w, 64); assert.equal(fm.h, 80, "manual pixel height 80");
  console.log("ok   manual height input 64×80");
  await ctx.close();
}

// ---- square still works when unlocked ----
{
  const d = dl(); const { page, ctx } = await open("/app", d);
  await upload(page, square);
  await page.click("#lockAspect"); await settle();
  await setRange(page, "width", 32); await setRange(page, "height", 32); await settle();
  const i = info(await exportFile(page, d));
  assert.equal(i.w, 32); assert.equal(i.h, 32); assert.equal(i.transparent, 0);
  await page.click("#lockAspect"); await settle();
  const j = info(await exportFile(page, d));
  assert.equal(j.w, 32); assert.equal(j.h, 32);
  console.log("ok   square 32×32 works unlocked and locked");
  await ctx.close();
}

// ---- background removal strength sliders (checked on the live result canvas, which is the exported pixel result) ----
const canvasInfo = (page) => page.$eval("#out", (c) => {
  const p = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let t = 0, semi = 0, op = 0;
  for (let i = 3; i < p.length; i += 4) { if (p[i] === 0) t++; else if (p[i] === 255) op++; else semi++; }
  return { w: c.width, h: c.height, transparent: t, semi, opaque: op };
});
const canvasPixel = (page, x, y) => page.$eval("#out", (c, x, y) => Array.from(c.getContext("2d").getImageData(x, y, 1, 1).data), x, y);
{
  const { page, ctx } = await open("/zh-tw/app");
  await page.click("#widthPresets [data-width='64'][data-h='64']");
  await upload(page, sprite);
  await page.click("#bgRemove"); await settle();
  await setRange(page, "bgTol", 0); await settle();
  const t0 = (await canvasInfo(page)).transparent;
  await setRange(page, "bgTol", 100); await settle();
  const t100 = (await canvasInfo(page)).transparent;
  assert.ok(t100 > t0, "higher removal strength removes more: " + t0 + " -> " + t100);
  assert.equal(await page.$eval("#bgTolV", (e) => e.textContent), "100");
  await setRange(page, "bgTol", 32); await settle();
  console.log("ok   removal strength slider 0–100 changes the live preview", JSON.stringify({ t0, t100 }));

  const h0 = (await canvasInfo(page)).transparent;
  const haloAt = async (v) => { await setRange(page, "bgHalo", v); await settle(); return (await canvasInfo(page)).transparent; };
  const h30 = await haloAt(30), h100 = await haloAt(100);
  assert.ok(h30 >= h0, "halo 30 removes at least as much as off");
  assert.ok(h100 > h0, "halo 100 removes the fringe: " + h0 + " -> " + h100);
  assert.ok(h100 >= h30, "higher halo strength removes at least as much");
  const beige = await canvasPixel(page, 32, 32);
  assert.equal(beige[3], 255, "beige figure pixels protected at halo 100: " + beige);
  assert.equal((await canvasPixel(page, 20, 20))[3], 255, "dark sprite kept");
  console.log("ok   halo cleanup strength slider", JSON.stringify({ off: h0, s30: h30, s100: h100, beige }));
  await setRange(page, "bgHalo", 0); await settle();

  const s0 = (await canvasInfo(page)).opaque;
  await setRange(page, "bgShrink", 1); await settle();
  const s1 = (await canvasInfo(page)).opaque;
  await setRange(page, "bgShrink", 2); await settle();
  const s2 = (await canvasInfo(page)).opaque;
  assert.ok(s1 < s0, "shrink 1 removes outer ring: " + s0 + " -> " + s1);
  assert.ok(s2 < s1, "shrink 2 removes a second ring: " + s1 + " -> " + s2);
  console.log("ok   edge shrink 0–2 px", JSON.stringify({ s0, s1, s2 }));
  await ctx.close();
}

// ---- alpha threshold ----
{
  const { page, ctx } = await open("/app");
  await page.click("#widthPresets [data-width='32'][data-h='32']");
  await upload(page, semi);
  const before = await canvasInfo(page);
  await page.click("#bgRemove"); await settle();
  await page.click("#bgAlphaOn"); await settle();
  await setRange(page, "bgAlpha", 128); await settle();
  const i = await canvasInfo(page);
  assert.equal(i.semi, 0, "alpha threshold leaves no semi-transparent pixels");
  assert.equal((await canvasPixel(page, 8, 16))[3], 0, "alpha 90 < 128 becomes transparent");
  assert.equal((await canvasPixel(page, 24, 16))[3], 255, "alpha 200 >= 128 becomes opaque");
  await setRange(page, "bgAlpha", 220); await settle();
  assert.equal((await canvasPixel(page, 24, 16))[3], 0, "threshold 220 makes alpha 200 transparent");
  console.log("ok   alpha threshold turns semi-transparent pixels fully transparent or opaque", JSON.stringify({ before, after: i }));
  await ctx.close();
}

assert.deepEqual(errors, [], "page errors");
await browser.close();
console.log("nonsquare tests passed");
