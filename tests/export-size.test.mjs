// GB-95: native 1x export, nearest-neighbour upscale, alpha preserved, background removal.
// BASE_URL=http://127.0.0.1:8795 node tests/export-size.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8795";
const dir = mkdtempSync(join(tmpdir(), "ps-export-"));
const sprite = join(dir, "sprite32.png");
execFileSync("python3", ["-c", [
  "from PIL import Image",
  "im = Image.new('RGBA', (32, 32))",
  "for y in range(32):",
  "    for x in range(32):",
  "        c = (244, 244, 244, 255) if ((x // 4) + (y // 4)) % 2 == 0 else (236, 236, 236, 255)",
  "        if 8 <= x < 24 and 10 <= y < 24: c = (60, 50, 55, 255)",
  "        if 12 <= x < 20 and 12 <= y < 18: c = (240, 236, 228, 255)",
  "        if 6 <= x < 8 and 14 <= y < 20: c = (238, 238, 238, 255)",
  "        im.putpixel((x, y), c)",
  "im.save(" + JSON.stringify(sprite) + ")",
].join("\n")]);
const transparent = join(dir, "transparent32.png");
execFileSync("python3", ["-c", [
  "from PIL import Image",
  "im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))",
  "for y in range(8, 24):",
  "    for x in range(8, 24): im.putpixel((x, y), (200, 40, 40, 255))",
  "im.save(" + JSON.stringify(transparent) + ")",
].join("\n")]);

function pngInfo(path) {
  const out = execFileSync("python3", ["-c", [
    "import json, sys",
    "from PIL import Image",
    "im = Image.open(sys.argv[1]); rgba = im.convert('RGBA')",
    "a = rgba.getchannel('A')",
    "px = list(rgba.getdata())",
    "semi = sum(1 for p in px if 0 < p[3] < 255)",
    "print(json.dumps({'w': im.width, 'h': im.height, 'mode': im.mode, 'alphaMin': a.getextrema()[0], 'alphaMax': a.getextrema()[1], 'semi': semi,",
    "  'transparent': sum(1 for p in px if p[3] == 0), 'corner': px[0], 'center': rgba.getpixel((im.width//2, im.height//2))}))",
  ].join("\n"), path]).toString();
  return JSON.parse(out);
}
function pixel(path, x, y) {
  return execFileSync("python3", ["-c", "import sys; from PIL import Image; print(*Image.open(sys.argv[1]).convert('RGBA').getpixel((int(sys.argv[2]), int(sys.argv[3]))))", path, String(x), String(y)]).toString().trim().split(" ").map(Number);
}
function blocksAreUniform(path, k) {
  return execFileSync("python3", ["-c", [
    "import sys",
    "from PIL import Image",
    "im = Image.open(sys.argv[1]).convert('RGBA'); k = int(sys.argv[2])",
    "ok = im.width % k == 0 and im.height % k == 0",
    "for y in range(0, im.height, k):",
    "    for x in range(0, im.width, k):",
    "        p = im.getpixel((x, y))",
    "        for yy in range(k):",
    "            for xx in range(k):",
    "                if im.getpixel((x + xx, y + yy)) != p: ok = False",
    "print('yes' if ok else 'no')",
  ].join("\n"), path, String(k)]).toString().trim() === "yes";
}

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
async function open(path, dl) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(path + ": " + e.message));
  await page.setViewport({ width: 1280, height: 1000 });
  if (dl) { const s = await page.createCDPSession(); await s.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl, browserContextId: ctx.id, eventsEnabled: true }); }
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.getElementById("plan").textContent.length > 3 && !/Loading|讀取方案中/.test(document.getElementById("plan").textContent));
  return { page, ctx };
}
const waitFile = async (d, ms = 10000) => { const t = Date.now(); while (Date.now() - t < ms) { const f = readdirSync(d).find((x) => /\.png$/.test(x) && !/crdownload$/.test(x)); if (f) return join(d, f); await new Promise((r) => setTimeout(r, 200)); } return null; };
async function upload(page, file) {
  const input = await page.$("#file"); await input.uploadFile(file);
  await page.waitForFunction(() => !document.getElementById("export").disabled && document.getElementById("dim").textContent.length > 0);
  await new Promise((r) => setTimeout(r, 400));
}
async function exportPng(page, dl) {
  for (const f of readdirSync(dl)) execFileSync("rm", ["-f", join(dl, f)]);
  await page.click("#export");
  const f = await waitFile(dl); assert.ok(f, "download missing: " + await page.$eval("#msg", (e) => e.textContent));
  await new Promise((r) => setTimeout(r, 200));
  return f;
}

{
  const { page, ctx } = await open("/zh-tw/app");
  assert.equal(await page.$eval("#scale", (e) => e.value), "1", "default export scale is 1");
  assert.equal(await page.$eval("#scaleInput", (e) => e.value), "1", "manual scale field shows 1");
  assert.deepEqual(await page.$$eval("#widthPresets [data-width]", (b) => b.slice(0, 4).map((x) => x.dataset.width)), ["16", "32", "48", "64"]);
  assert.deepEqual(await page.$$eval("#widthPresets [data-width]", (b) => b.map((x) => x.dataset.width + "x" + x.dataset.h)), ["16x16", "32x32", "48x48", "64x64", "32x64", "64x64", "64x96", "64x80", "32x8", "36x36", "32x16", "64x8", "128x128"], "game size presets");
  assert.match(await page.$eval("#scalePresets", (e) => e.textContent), /×1 原始大小/);
  assert.match(await page.$eval("#bgBox", (e) => e.textContent), /去除背景/);
  await ctx.close();
  console.log("ok   default export scale ×1, presets 16/32/48/64, Traditional Chinese labels");
}
{
  const { page, ctx } = await open("/zh-cn/app");
  const txt = await page.$eval("#bgBox", (e) => e.textContent);
  assert.match(txt, /去除背景/);
  assert.doesNotMatch(txt, /預覽|檔/, "Simplified Chinese page uses simplified wording: " + txt);
  assert.match(await page.$eval("#widthPresets", (e) => e.textContent), /画布尺寸快捷选择/);
  await ctx.close();
  const en = await open("/app");
  assert.match(await en.page.$eval("#scalePresets", (e) => e.textContent), /original size/);
  await en.ctx.close();
  console.log("ok   Simplified Chinese and English labels");
}

{
  const dl = mkdtempSync(join(tmpdir(), "ps-dl-"));
  const { page, ctx } = await open("/app", dl);
  await page.click("#widthPresets [data-width='32']");
  assert.equal(await page.$eval("#width", (e) => e.value), "32");
  assert.equal(await page.$eval("#widthInput", (e) => e.value), "32");
  await upload(page, transparent);
  assert.equal(await page.$eval("#dim", (e) => e.textContent), "32×32");
  assert.match(await page.$eval("#outSize", (e) => e.textContent), /32×32 px \(×1/);
  const info = pngInfo(await exportPng(page, dl));
  assert.equal(info.w, 32); assert.equal(info.h, 32);
  assert.equal(info.alphaMin, 0, "transparent pixels exported with alpha 0");
  assert.equal(info.semi, 0, "no semi-transparent pixels");
  assert.equal(info.corner[3], 0);
  assert.deepEqual(info.center, [200, 40, 40, 255]);
  console.log("ok   1× export of a transparent 32×32 sprite is 32×32 with alpha preserved", JSON.stringify(info));

  await page.click("#scalePresets [data-scale='4']");
  assert.equal(await page.$eval("#scale", (e) => e.value), "4");
  assert.match(await page.$eval("#outSize", (e) => e.textContent), /128×128 px \(×4/);
  const i4 = pngInfo(await exportPng(page, dl));
  assert.equal(i4.w, 128); assert.equal(i4.h, 128);
  assert.equal(i4.semi, 0, "×4 has no semi-transparent edge pixels");
  assert.ok(blocksAreUniform(await exportPng(page, dl), 4), "×4 is nearest-neighbour");
  assert.equal(i4.corner[3], 0);
  console.log("ok   ×4 export is 128×128, nearest-neighbour, alpha preserved");
  await ctx.close();
}

{
  const dl = mkdtempSync(join(tmpdir(), "ps-dl-"));
  const { page, ctx } = await open("/zh-tw/app", dl);
  await page.click("#widthPresets [data-width='32']");
  await upload(page, sprite);
  const before = pngInfo(await exportPng(page, dl));
  assert.equal(before.w, 32); assert.equal(before.transparent, 0, "without removal the opaque checkerboard stays");
  await page.click("#bgRemove");
  await new Promise((r) => setTimeout(r, 500));
  const color = await page.$eval("#bgColor", (e) => e.value);
  console.log("     auto background colour", color);
  const f1 = await exportPng(page, dl);
  const after = pngInfo(f1);
  assert.equal(after.w, 32); assert.equal(after.h, 32);
  assert.equal(after.corner[3], 0, "background corner is transparent");
  assert.ok(after.transparent > 300, "most background pixels removed: " + after.transparent);
  assert.equal(after.semi, 0);
  assert.equal(pixel(f1, 16, 15)[3], 255, "light wool enclosed by the sprite kept");
  assert.equal(pixel(f1, 16, 20)[3], 255, "sprite interior kept");
  console.log("ok   background removal: checkerboard becomes transparent, sprite and enclosed light pixels kept", JSON.stringify(after));

  await page.$eval("#bgHalo", (e) => { e.value = e.value === "0" ? "100" : "0"; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await new Promise((r) => setTimeout(r, 500));
  const f2 = await exportPng(page, dl);
  console.log("     halo pixel", pixel(f2, 6, 16), "wool", pixel(f2, 16, 15));
  assert.equal(pixel(f2, 6, 16)[3], 0, "light halo pixel next to background removed");
  assert.equal(pixel(f2, 16, 15)[3], 255, "light wool inside sprite kept with halo removal");
  console.log("ok   halo removal strips the light fringe but keeps light sprite pixels");

  await page.$eval("#bgHalo", (e) => { e.value = e.value === "0" ? "100" : "0"; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.select("#bgMode", "all");
  await new Promise((r) => setTimeout(r, 500));
  const all = pngInfo(await exportPng(page, dl));
  assert.ok(all.transparent >= after.transparent);
  console.log("ok   remove-all-matching mode works");
  await ctx.close();
}

assert.deepEqual(errors, [], "page errors");
await browser.close();
console.log("export-size tests passed");
