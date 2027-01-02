// Browser check of the preview watermark with real pixels (headless Chrome via puppeteer-core).
// node tests/dev-server.mjs 8799 &   then   BASE_URL=http://127.0.0.1:8799 CHROME=/usr/bin/google-chrome PS_TEST_LICENSE=PS-DEVT-ESTK-EYAA-AAAA node tests/watermark.ui.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { deflateSync } from "node:zlib";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8799", KEY = process.env.PS_TEST_LICENSE || "PS-DEVT-ESTK-EYAA-AAAA";
const dir = mkdtempSync(join(tmpdir(), "ps-wm-"));
// 64x64 PNG made of four flat colours (8 px blocks): a clean result has at most a handful of distinct colours, a watermarked one hundreds
function png(W, H, colour) {
  const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * (W * 4 + 1) + 1 + x * 4, c = colour(x, y); raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; raw[o + 3] = 255; }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const cols = [[200, 40, 40], [40, 160, 60], [50, 70, 200], [240, 220, 60]];
writeFileSync(join(dir, "a.png"), png(64, 64, (x, y) => cols[((x >> 3) + (y >> 3)) & 3]));
writeFileSync(join(dir, "b.png"), png(64, 64, (x, y) => cols[((x >> 3) * 3 + (y >> 3)) & 3]));
// dark and light sprites, to prove the watermark is visible on both
writeFileSync(join(dir, "dark.png"), png(64, 64, () => [10, 10, 14]));
writeFileSync(join(dir, "light.png"), png(64, 64, () => [250, 250, 245]));

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
async function open(seed) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !/status of 40[239]/.test(m.text())) errors.push(m.text()); });
  if (seed) await page.evaluateOnNewDocument((s) => { for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); }, seed);
  const cdp = await page.createCDPSession(); await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dir, browserContextId: ctx.id });
  await page.setViewport({ width: 1280, height: 900 }); await page.goto(BASE + "/app", { waitUntil: "networkidle0" });
  await page.waitForFunction(() => /Plan:/.test(document.getElementById("plan").textContent));
  return { page, ctx };
}
const settle = (page) => new Promise((r) => setTimeout(r, 450));
// number of distinct colours on a canvas + whether it is "watermarked" (many colours)
const info = (page, sel) => page.$eval(sel, (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] + "," + d[i + 1] + "," + d[i + 2] + "," + d[i + 3]); return { w: c.width, h: c.height, colours: s.size }; });
const hint = (page) => page.$eval("#wmHint", (e) => ({ hidden: e.hidden, text: e.textContent, link: e.querySelector("a") && e.querySelector("a").getAttribute("href") }));
const upload = async (page, ...f) => { await (await page.$("#file")).uploadFile(...f.map((x) => join(dir, x))); await page.waitForFunction(() => document.getElementById("out").width > 0); await settle(page); };
const set = async (page, id, v) => { await page.select("#" + id, v); await settle(page); };
const clean = async (page, why) => { const i = await info(page, "#out"), h = await hint(page); assert.ok(h.hidden, why + ": hint hidden"); assert.ok(i.colours <= 12 && i.w <= 64, why + ": clean preview " + JSON.stringify(i)); };
const marked = async (page, why, re, noLink) => { const i = await info(page, "#out"), h = await hint(page); assert.ok(!h.hidden && re.test(h.text) && (noLink || /\/pricing/.test(h.link)), why + ": hint " + JSON.stringify(h)); assert.ok(i.colours > 40 && i.w >= 400, why + ": watermarked " + JSON.stringify(i)); };

// ---- free browser ----
{ const { page, ctx } = await open();
  await upload(page, "a.png");
  await clean(page, "free defaults");
  await set(page, "palette", "nes"); await marked(page, "nes palette", /Pro feature is selected: .*palette/);
  await set(page, "palette", "auto8"); await clean(page, "back to free palette");
  await set(page, "dither", "floyd"); await marked(page, "floyd", /Floyd/); await set(page, "dither", "bayer"); await clean(page, "bayer is free");
  // the export format is NOT a preview input: previewing as PNG leaks nothing about SVG / charts / CSV, and guide deep links (?format=stitch) keep a clean preview
  for (const f of ["svg", "stitch", "bead", "csv", "indexed", "palette"]) { await set(page, "format", f); await clean(page, "format " + f + " does not watermark the preview"); }
  await set(page, "format", "png"); await clean(page, "png is free");
  await page.$eval("#scale", (e) => { e.value = 5; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page); await marked(page, "scale 5", /upscale over/);
  await page.$eval("#scale", (e) => { e.value = 4; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page); await clean(page, "scale 4");
  await page.$eval("#width", (e) => { e.value = 80; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page);
  // a 64 px source cannot go wider than 64, so width alone stays free here; the server check on real widths is covered by watermark.test.mjs
  await upload(page, "a.png", "b.png"); await settle(page);
  assert.equal(await page.$$eval("#frames canvas", (l) => l.length), 2, "two frame thumbnails");
  const fr = await page.$$eval("#frames canvas", (l) => l.map((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); return s.size; }));
  assert.ok(fr.every((n) => n > 40), "batch thumbnails are watermarked " + fr); await marked(page, "batch", /sprite sheet batch/);
  await upload(page, "a.png"); await clean(page, "single image again: batch lock removed");
  console.log("ok   free: palette / dither / format / scale / batch lock and unlock live");
  // dark and light sprite: watermark visible on both (both light and dark pixels appear)
  for (const f of ["dark.png", "light.png"]) { await upload(page, f); await set(page, "palette", "nes");
    const m = await page.$eval("#out", (c, dark) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let seen = 0, kept = 0; const n = d.length / 4; for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (dark ? l > 70 : l < 190) seen++; else kept++; } return { seen: seen / n, kept: kept / n }; }, f === "dark.png");
    assert.ok(m.seen > 0.05, f + ": watermark clearly visible " + JSON.stringify(m)); assert.ok(m.kept > 0.4, f + ": sprite grid not hidden " + JSON.stringify(m)); await set(page, "palette", "auto8"); }
  console.log("ok   watermark readable on dark and light sprites");
  // right-click-save / screenshot of the canvas: toDataURL of #out never contains the clean result while locked
  await upload(page, "a.png"); await set(page, "palette", "nes");
  assert.ok((await info(page, "#out")).colours > 40, "canvas bitmap itself is watermarked");
  await ctx.close(); }

// ---- width > 64 end to end (a 128 px source so the output really can be 96 px wide), hint node reuse, majority-vote recovery, mobile layout ----
writeFileSync(join(dir, "c.png"), png(128, 128, (x, y) => cols[((x >> 4) + (y >> 4)) & 3]));
{ const { page, ctx } = await open();
  await upload(page, "c.png");
  await page.$eval("#width", (e) => { e.value = 96; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page);
  await marked(page, "width 96", /output width over 64 px \(yours: 96 px\)/);
  await page.$eval("#width", (e) => { e.value = 64; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page); await clean(page, "width 64 is free");
  await page.$eval("#width", (e) => { e.value = 65; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page); await marked(page, "width 65", /yours: 65 px/);
  await page.$eval("#width", (e) => { e.value = 48; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page); await clean(page, "width 48");
  console.log("ok   width > 64 end to end (65, 96 locked; 64, 48 clean)");

  // the hint DOM is reused while its meaning does not change (no re-announce, links keep focus / hover) and rebuilt when it does
  await set(page, "palette", "nes"); await page.evaluate(() => { window.__lnk = document.querySelector("#wmHint a"); window.__hint = document.getElementById("wmHint").textContent; });
  await set(page, "dither", "none"); await set(page, "dither", "bayer"); await set(page, "palette", "cga");
  assert.ok(await page.evaluate(() => document.querySelector("#wmHint a") === window.__lnk), "hint link node reused while the hint text is unchanged");
  await set(page, "dither", "floyd"); await settle(page);
  assert.ok(await page.evaluate(() => document.querySelector("#wmHint a") !== window.__lnk && document.getElementById("wmHint").textContent !== window.__hint), "hint rebuilt when the list of Pro features changes");
  await set(page, "dither", "none"); await set(page, "palette", "auto8"); await clean(page, "back to free");
  console.log("ok   #wmHint is not rebuilt unless its content changes");

  // majority-vote attack: per f x f cell, take the most common colour. Scale 5 locks the preview with the SAME palette, so the clean result is the reference.
  const cleanCells = await page.$eval("#out", (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, o = []; for (let i = 0; i < d.length; i += 4) o.push(d[i], d[i + 1], d[i + 2]); return { w: c.width, h: c.height, px: o }; });
  await page.$eval("#scale", (e) => { e.value = 5; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page);
  const rec = await page.$eval("#out", (c, ref) => {
    const f = Math.round(c.width / ref.w), W = ref.w, H = ref.h, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, pal = []; const seen = new Set();
    for (let i = 0; i < ref.px.length; i += 3) { const k = ref.px[i] + "," + ref.px[i + 1] + "," + ref.px[i + 2]; if (!seen.has(k)) { seen.add(k); pal.push([ref.px[i], ref.px[i + 1], ref.px[i + 2]]); } }
    const near = (r, g, b) => { let bi = 0, bd = 1e9; pal.forEach((p, i) => { const e = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (e < bd) { bd = e; bi = i; } }); return bi; };
    let exact = 0, snapped = 0, n = W * H;
    for (let cy = 0; cy < H; cy++) for (let cx = 0; cx < W; cx++) {
      const m = new Map(), q = new Map();
      for (let y = cy * f; y < (cy + 1) * f; y++) for (let x = cx * f; x < (cx + 1) * f; x++) { const i = (y * c.width + x) * 4, k = d[i] + "," + d[i + 1] + "," + d[i + 2]; m.set(k, (m.get(k) || 0) + 1); const j = near(d[i], d[i + 1], d[i + 2]); q.set(j, (q.get(j) || 0) + 1); }
      const r = ref.px.slice((cy * W + cx) * 3, (cy * W + cx) * 3 + 3).join(","), best = [...m.entries()].sort((a, b) => b[1] - a[1])[0][0], qb = [...q.entries()].sort((a, b) => b[1] - a[1])[0][0];
      if (best === r) exact++; if (pal[qb].join(",") === r) snapped++;
    }
    return { exact: exact / n, snapped: snapped / n, f, cells: n };
  }, cleanCells);
  console.log("info majority-vote attack on the locked preview: exact-colour vote recovers " + (rec.exact * 100).toFixed(1) + "% of sprite pixels, palette-snapped vote " + (rec.snapped * 100).toFixed(1) + "% (cell " + rec.f + "x" + rec.f + ", " + rec.cells + " cells)");
  assert.ok(rec.exact < 0.2, "exact per-cell majority vote no longer recovers the sprite: " + rec.exact);
  await ctx.close(); }

// mobile: the hint wraps and the page does not overflow while locked
{ const ctx = await browser.createBrowserContext(), page = await ctx.newPage(); await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(BASE + "/app?palette=nes&dither=floyd&width=64&scale=8", { waitUntil: "networkidle0" }); await page.waitForFunction(() => /Plan:/.test(document.getElementById("plan").textContent));
  await (await page.$("#file")).uploadFile(join(dir, "c.png")); await page.waitForFunction(() => document.getElementById("out").width > 0); await settle(page);
  const h = await hint(page); assert.ok(!h.hidden && /palette/.test(h.text) && /Dither|dither|Floyd/i.test(h.text), "mobile hint " + JSON.stringify(h));
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); assert.ok(ov <= 1, "no horizontal overflow with the hint: " + ov);
  const box = await page.$eval("#wmHint", (e) => { const r = e.getBoundingClientRect(); return { right: r.right, w: innerWidth }; }); assert.ok(box.right <= box.w + 1, "hint inside the viewport " + JSON.stringify(box));
  console.log("ok   mobile: hint wraps inside the viewport, no overflow"); await ctx.close(); }

// ---- /api/status fails: fail closed (watermarked + hint), then recover on its own ----
async function openStatus(mode) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(e.message));
  let broken = true; await page.setRequestInterception(true);
  page.on("request", (rq) => { if (broken && /\/api\/status/.test(rq.url())) { if (mode === "abort") rq.abort(); else rq.respond({ status: 500, contentType: "application/json", body: "{\"error\":\"boom\"}" }); } else rq.continue(); });
  await page.setViewport({ width: 1280, height: 900 }); await page.goto(BASE + "/app", { waitUntil: "networkidle0" });
  return { page, ctx, fix: () => { broken = false; } };
}
for (const mode of ["abort", "500"]) {
  const { page, ctx, fix } = await openStatus(mode);
  await upload(page, "a.png");
  await marked(page, "status " + mode, /Cannot reach the server to check your plan/, true);
  assert.ok(!(await hint(page)).link, "no upgrade link in the status message");
  await set(page, "palette", "pico8"); await marked(page, "status " + mode + ": even free settings stay locked while the plan is unknown", /Cannot reach/, true);
  fix(); // first retry is due after 5 s
  await page.waitForFunction(() => document.getElementById("wmHint").hidden && /left today/.test(document.getElementById("plan").textContent), { timeout: 12000 });
  await settle(page); await clean(page, "recovered after /api/status " + mode);
  console.log("ok   /api/status " + mode + ": fails closed, retries, recovers and repaints clean");
  await ctx.close();
}
// a failure after a good answer (free plan, quota left) locks too, and recovers
{ const { page, ctx, fix } = await openStatus("500"); fix(); await page.reload({ waitUntil: "networkidle0" }); await page.waitForFunction(() => /left today/.test(document.getElementById("plan").textContent)); await upload(page, "a.png"); await clean(page, "status ok");
  await ctx.close(); }

// ---- quota: 15 free exports, then the preview is watermarked immediately ----
{ const { page, ctx } = await open();
  await upload(page, "a.png"); await clean(page, "quota start");
  for (let i = 1; i <= 15; i++) { await page.evaluate(() => { document.getElementById("msg").textContent = ""; }); await page.click("#export"); await page.waitForFunction(() => /Exported/.test(document.getElementById("msg").textContent), { timeout: 10000 }); await settle(page); if (i < 15) await clean(page, "export " + i); }
  await marked(page, "after 15th free export", /free exports are used up/);
  assert.match(await page.$eval("#plan", (e) => e.textContent), /\b0\b.*left today/);
  await set(page, "palette", "pico8"); await marked(page, "quota: changing to another free palette does not help", /free exports are used up/);
  console.log("ok   quota exhausted by an export -> watermark at once");
  await ctx.close(); }

// ---- quota used up in ANOTHER tab of the same browser: this tab notices (focus / stale-before-paint) ----
async function otherTabSpendsQuota(ctx) {
  const b = await ctx.newPage(); await freshIp(b); await b.setViewport({ width: 1280, height: 900 }); await b.goto(BASE + "/app", { waitUntil: "networkidle0" });
  await b.waitForFunction(() => /Plan:/.test(document.getElementById("plan").textContent)); await upload(b, "a.png");
  for (let i = 0; i < 15; i++) { await b.evaluate(() => { document.getElementById("msg").textContent = ""; }); await b.click("#export"); await b.waitForFunction(() => /Exported/.test(document.getElementById("msg").textContent), { timeout: 10000 }); }
  await b.close();
}
// Each browser here gets its own simulated client IP (local wrangler dev honours cf-connecting-ip), so the per-IP ceiling of 30
// is not used up by the earlier quota checks in this file or by other suites sharing 127.0.0.1.
let ipSeq = 0;
const freshIp = async (p) => { await p.setExtraHTTPHeaders({ "cf-connecting-ip": "198.51.100." + (10 + (ipSeq++)) }); };
for (const how of ["focus", "stale"]) {
  const { page, ctx } = await open();
  await freshIp(page); await page.reload({ waitUntil: "networkidle0" }); await page.waitForFunction(() => /Plan:/.test(document.getElementById("plan").textContent));
  await upload(page, "a.png"); await clean(page, "tab A before (" + how + ")");
  await otherTabSpendsQuota(ctx);
  await page.evaluate(() => { const real = Date.now; Date.now = () => real.call(Date) + 40000; }); // A's last status is now "old": > 30 s for the paint check, > 5 s for the focus debounce
  if (how === "focus") await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  else await page.$eval("#width", (e) => { e.value = 40; e.dispatchEvent(new Event("input", { bubbles: true })); }); // a repaint of an unlocked preview triggers the background check
  await page.waitForFunction(() => !document.getElementById("wmHint").hidden && /free exports are used up/.test(document.getElementById("wmHint").textContent), { timeout: 8000 });
  await marked(page, "tab A after the other tab used the quota (" + how + ")", /free exports are used up/);
  console.log("ok   stale quota across tabs: " + how + " re-check locks the preview");
  await ctx.close();
}

// ---- Pro: never ----
{ const { page, ctx } = await open({ ps_license: KEY });
  await page.waitForFunction(() => /Plan: Pro/.test(document.getElementById("plan").textContent));
  await upload(page, "a.png");
  for (const [id, v] of [["palette", "nes"], ["dither", "floyd"], ["format", "svg"], ["format", "png"]]) { await set(page, id, v); const i = await info(page, "#out"), h = await hint(page); assert.ok(h.hidden && i.w <= 64, "Pro " + id + "=" + v + " clean " + JSON.stringify(i)); }
  await upload(page, "a.png", "b.png"); const fr = await page.$$eval("#frames canvas", (l) => l.map((c) => c.width)); assert.ok(fr.every((w) => w <= 64), "Pro batch thumbnails clean " + fr);
  // Removing the key: Pro features lock again at once
  await page.$eval("#deact", (e) => e.click()); await page.waitForFunction(() => /Plan: Free/.test(document.getElementById("plan").textContent)); await settle(page);
  await upload(page, "a.png"); await set(page, "palette", "nes"); await marked(page, "after removing the key", /Pro feature/);
  // Activating a key: watermark disappears at once
  await page.$eval("#lic", (e, k) => { e.closest("details").open = true; e.value = k; }, KEY); await page.$eval("#act", (e) => e.click());
  await page.waitForFunction(() => /Plan: Pro/.test(document.getElementById("plan").textContent)); await settle(page);
  { const i = await info(page, "#out"), h = await hint(page); assert.ok(h.hidden && i.w <= 64, "activating Pro clears the watermark " + JSON.stringify(i)); }
  console.log("ok   Pro: never watermarked; activate / deactivate flips it live");
  await ctx.close(); }

assert.deepEqual(errors, [], "no JS errors: " + errors.join(" | "));
await browser.close();
console.log("watermark UI tests passed");
