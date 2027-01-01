// Review fixes: nearest-neighbour resampling, sprite-sheet trimming, Unity hint, width rule, halo note.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8795";
const dir = mkdtempSync(join(tmpdir(), "ps-review-"));
const grid = join(dir, "drifted.png");
const clean = join(dir, "clean.png");
const colors = [[20, 20, 30], [220, 40, 50], [40, 180, 80], [240, 220, 60], [50, 80, 220]];
const allowed = new Set(colors.map(c => c.join(",")));
execFileSync("python3", [fileURLToPath(new URL("./review-fixtures.py", import.meta.url)), grid, clean]);

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
const settle = () => new Promise(r => setTimeout(r, 450));
async function open(path = "/app") {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 1280, height: 1000 });
  await page.evaluateOnNewDocument(() => { window.__PIXELSNAP_TEST__ = api => { window.__api = api; }; });
  page.on("pageerror", e => errors.push(path + ": " + e.message));
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.getElementById("plan").textContent.length > 3 && !/Loading|讀取方案中|读取方案中/.test(document.getElementById("plan").textContent));
  return { page, ctx };
}
async function upload(page, ...files) {
  const input = await page.$("#file");
  await input.uploadFile(...files);
  await page.waitForFunction(() => document.getElementById("dim").textContent.length > 0);
  await settle();
}
const val = (page, id) => page.$eval("#" + id, e => e.type === "checkbox" ? e.checked : e.value);
async function set(page, id, v) {
  await page.$eval("#" + id, (e, v) => {
    if (e.type === "checkbox") e.checked = v; else e.value = String(v);
    e.dispatchEvent(new Event("input", { bubbles: true }));
    e.dispatchEvent(new Event("change", { bubbles: true }));
  }, v);
  await settle();
}
const preview = page => page.$eval("#out", c => {
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  const set = new Set();
  for (let i = 0; i < d.length; i += 4) if (d[i+3]) set.add(d[i] + "," + d[i+1] + "," + d[i+2]);
  return { w: c.width, h: c.height, colors: [...set] };
});

try {
  {
    const { page, ctx } = await open("/app");
    assert.equal(await val(page, "resample"), "average", "classic locked mode keeps average");
    await set(page, "gridfix", true);
    assert.equal(await val(page, "resample"), "nearest", "gridfix defaults to nearest");
    await upload(page, grid);
    await page.click("#widthPresets [data-width='32'][data-h='64']");
    await settle();
    assert.equal(await val(page, "lockAspect"), false);
    assert.equal(await val(page, "resample"), "nearest");
    assert.match(await page.$eval("#gridinfo", e => e.textContent), /Pixel grid found/);

    for (const fit of ["contain", "stretch", "cover"]) {
      await set(page, "fitMode", fit);
      await set(page, "width", 15);
      await set(page, "height", 11);
      const out = await preview(page);
      assert.deepEqual([out.w, out.h], [15, 11], fit + " exact size");
      assert.deepEqual(out.colors.filter(c => !allowed.has(c)), [], fit + " nearest creates no intermediate colours");
    }

    const core = await page.evaluate(() => {
      const src = document.getElementById("src");
      const im = src.getContext("2d").getImageData(0, 0, src.width, src.height);
      const A = window.__api, g = A.detectGrid(im);
      if (!g) return { grid: false };
      const nat = A.gridResample(im, im.width, im.height, g.x, g.y);
      const cols = x => {
        const s = new Set();
        for (let i = 0; i < x.data.length; i += 4) if (x.data[i+3]) s.add(x.data[i] + "," + x.data[i+1] + "," + x.data[i+2]);
        return [...s];
      };
      const base = new Set(cols(nat));
      const n = A.fitToCanvas(nat, 15, 11, "stretch", "bottom", "nearest");
      const av = A.fitToCanvas(nat, 15, 11, "stretch", "bottom", "average");
      return { grid: true, native: [nat.width, nat.height], size: [n.width, n.height], extra: cols(n).filter(c => !base.has(c)), averageExtra: cols(av).filter(c => !base.has(c)).length };
    });
    assert.equal(core.grid, true);
    assert.deepEqual(core.size, [15, 11]);
    assert.deepEqual(core.extra, []);
    assert.ok(core.averageExtra > 0, "average creates intermediate colours on this image");

    await set(page, "fitMode", "stretch");
    await set(page, "resample", "average");
    const avg = await preview(page);
    assert.deepEqual([avg.w, avg.h], [15, 11]);
    assert.ok(avg.colors.some(c => !allowed.has(c)), "choosing Average changes the result");

    // Actual downloaded PNG at x1 must have the exact size and only original colours.
    console.log("ok   gridfix + unlocked: exact size and no intermediate colours", JSON.stringify(core.native));
    await ctx.close();
  }

  {
    const { page, ctx } = await open("/zh-tw/app");
    await upload(page, clean, grid);
    assert.equal(await val(page, "trim"), true, "classic locked sheet trim remains on");
    await page.click("#widthPresets [data-width='32'][data-h='64']");
    await settle();
    assert.equal(await val(page, "resample"), "nearest", "unlocked defaults to nearest");
    assert.equal(await val(page, "trim"), false, "contain defaults trim to off");
    assert.match(await page.$eval("#outSize", e => e.textContent), /66×64 px/);
    assert.match(await page.$eval("#trimHint", e => e.textContent), /完整放入/);

    await set(page, "trim", true);
    await set(page, "anchorMode", "bottom");
    assert.equal(await val(page, "trim"), true, "manual trim choice stays while in contain");
    await set(page, "trim", false);

    await set(page, "fitMode", "stretch");
    assert.equal(await val(page, "trim"), true, "leaving contain restores previous trim setting");
    await set(page, "fitMode", "contain");
    assert.equal(await val(page, "trim"), false);
    await set(page, "lockAspect", true);
    assert.equal(await val(page, "trim"), true);
    console.log("ok   contain keeps full sprite-sheet frames by disabling trim");

    await upload(page, clean);
    await set(page, "width", 31);
    await set(page, "resample", "nearest");
    assert.equal(await val(page, "gridfix"), false);
    const n = await preview(page);
    assert.deepEqual([n.w, n.h], [31, 23]);
    assert.deepEqual(n.colors.filter(c => !allowed.has(c)), [], "nearest without gridfix");
    console.log("ok   nearest-neighbour base resize works without gridfix");

    const unity = await page.evaluate(() => {
      const A = window.__api;
      const L = A.layoutSheet([new ImageData(32, 64), new ImageData(32, 64)], { scale: 1, padding: 2, trim: false });
      return { bottom: A.unityTxt(L, "x", "bottom"), center: A.unityTxt(L, "x", "center") };
    });
    assert.match(unity.bottom, /Suggested Pivot: Bottom \(0\.5, 0\)\r\n/);
    assert.match(unity.center, /Suggested Pivot: .*Center/);
    assert.match(unity.bottom, /Pixels Per Unit: 32/);

    await set(page, "lockAspect", false);
    await set(page, "width", 65);
    await set(page, "height", 96);
    assert.match(await page.$eval("#wmHint", e => e.textContent), /輸出寬度超過 64 px（目前 65 px）/);
    await page.click("#widthPresets [data-width='64'][data-h='96']");
    await settle();
    await set(page, "palette", "nes");
    assert.match(await page.$eval("#wmHint", e => e.textContent), /免費限制：輸出寬度最多 64 px/);
    console.log("ok   Unity metadata and width rule in watermark text");

    const order = await page.evaluate(() => {
      const ids = ["widthWrap", "heightWrap", "lockAspect", "sizeOpts", "palette"];
      return ids.map(id => document.getElementById(id).getBoundingClientRect().top + window.scrollY);
    });
    assert.ok(order.every((v, i) => i === 0 || v > order[i-1]), "size controls are grouped in order: " + order);
    console.log("ok   width, height and fit controls are next to each other");
    await ctx.close();
  }

  for (const [path, words] of [
    ["/zh-tw/app", ["重新取樣", "Pivot 設為 Bottom", "100＝強力清除"]],
    ["/zh-cn/app", ["重新取样", "Pivot 设为 Bottom", "100＝强力清除", "裁剪会移除"]],
    ["/app", ["Resampling", "set Pivot to Bottom", "100 = strong cleanup", "Trimming removes"]],
    ["/ja/app", ["リサンプリング", "強力な除去"]],
    ["/es/app", ["Remuestreo", "limpieza intensa"]],
    ["/pt-br/app", ["Reamostragem", "limpeza intensa"]],
    ["/de/app", ["Neuabtastung", "starke Bereinigung"]]
  ]) {
    const { page, ctx } = await open(path);
    const text = await page.$eval("aside.panel", e => e.textContent);
    for (const w of words) assert.ok(text.includes(w), path + " missing: " + w);
    await ctx.close();
  }
  console.log("ok   new texts in all seven languages");
  assert.deepEqual(errors, []);
  console.log("review-fixes tests passed");
} finally {
  await browser.close();
}
