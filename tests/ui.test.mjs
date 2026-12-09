// Browser test with headless Chrome (puppeteer-core): desktop + mobile, upload, grid fix, export, gating, language.
// BASE_URL=http://127.0.0.1:8799 CHROME=/usr/bin/google-chrome IMG_DIR=/path/with/demon.png [PS_TEST_LICENSE=...] node tests/ui.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { execFileSync } from "node:child_process";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8799", IMG = process.env.IMG_DIR || tmpdir() + "/pixelsnap-real", SHOTS = process.env.SHOTS || "";
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
async function open(path, { mobile = false, lang = "en-US", dl } = {}) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(path + ": " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/status of 40[239]/.test(m.text())) errors.push(path + ": " + m.text()); });
  await page.evaluateOnNewDocument((l) => { Object.defineProperty(navigator, "languages", { get: () => [l] }); Object.defineProperty(navigator, "language", { get: () => l }); }, lang);
  if (mobile) await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); else await page.setViewport({ width: 1280, height: 900 });
  if (dl) { const s = await page.createCDPSession(); await s.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl, browserContextId: ctx.id, eventsEnabled: true }); }
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  return { page, ctx };
}
const waitFile = async (dir, re, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { const f = readdirSync(dir).find((x) => re.test(x) && !/crdownload$/.test(x)); if (f) return join(dir, f); await new Promise((r) => setTimeout(r, 200)); } return null; };

// 1. every page, desktop + mobile: 200, no JS errors, no horizontal overflow on mobile
for (const p of ["/", "/app", "/pricing", "/ai-pixel-art-fix", "/sprite-sheet-export", "/license", "/privacy", "/terms", "/zh-tw", "/zh-tw/app", "/zh-tw/pricing"]) {
  for (const mobile of [false, true]) {
    const { page, ctx } = await open(p, { mobile });
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(ov <= 1, "horizontal overflow " + ov + "px on " + p + (mobile ? " (mobile)" : ""));
    if (SHOTS && mobile && ["/", "/app", "/pricing", "/zh-tw/app"].includes(p)) await page.screenshot({ path: SHOTS + "/m" + p.replace(/\//g, "_") + ".png", fullPage: true });
    await ctx.close();
  }
}
console.log("ok   11 pages x desktop/mobile: no overflow");

// 2. browser language: zh visitor on / goes to /zh-tw; saved choice wins
{ const { page, ctx } = await open("/", { lang: "zh-TW" }); assert.match(page.url(), /\/zh-tw$/); 
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click("a.lang")]); assert.equal(new URL(page.url()).pathname, "/");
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
  await page.click("details summary"); await page.type("#lic", process.env.PS_TEST_LICENSE); await page.click("#act");
  await page.waitForFunction(() => /Pro/.test(document.getElementById("plan").textContent) && /activated/.test(document.getElementById("msg").textContent), { timeout: 10000 });
  await (await page.$("#file")).uploadFile(join(IMG, "demon.png"), join(IMG, "bat.png"), join(IMG, "ash.png"));
  await page.click("#gridfix"); await page.waitForFunction(() => !document.getElementById("sheetOpts").hidden);
  await page.select("#palette", "endesga32"); await new Promise((r) => setTimeout(r, 400));
  await page.click("#export"); const z = await waitFile(dl2, /\.zip$/, 15000); assert.ok(z, "zip downloaded");
  const ls = execFileSync("python3", ["-c", "import zipfile,sys,json;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;j=json.loads(z.read('pixelsnap_sheet.json'));t=z.read('pixelsnap_sheet.tres').decode();print(sorted(z.namelist()),len(j['frames']),t.splitlines()[0])", z]).toString().trim();
  assert.match(ls, /IMPORT-UNITY\.txt.*pixelsnap_sheet\.json.*pixelsnap_sheet\.png.*pixelsnap_sheet\.tres.* 3 \[gd_resource type="SpriteFrames"/); console.log("ok   Pro: activate key, sprite sheet ZIP -> " + ls);
  await page.click("#deact"); await ctx.close();
} else console.log("skip Pro flow (no PS_TEST_LICENSE)");
await browser.close();
if (errors.length) { console.log("JS errors:\n" + errors.join("\n")); process.exit(1); }
console.log("ui tests passed");
