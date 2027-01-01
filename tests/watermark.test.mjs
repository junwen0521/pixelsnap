// Preview watermark: trigger logic (must match the server's /api/export gating), drawing, and guards on app.js.
// node tests/watermark.test.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import worker from "./load-worker.mjs";
import { loadCore } from "./harness.mjs";
const C = loadCore();
const app = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
const wsrc = readFileSync(new URL("../src/worker.js", import.meta.url), "utf8");

// ---- 1. limits in app.js are the limits in worker.js ----
const wl = /const FREE_LIMITS = \{ maxWidth: (\d+), maxScale: (\d+), maxHeight: (\d+) \}/.exec(wsrc);
assert.ok(wl, "worker FREE_LIMITS found");
assert.deepEqual(C.FREE_LIMITS, { maxWidth: +wl[1], maxHeight: +wl[3], maxScale: +wl[2] }, "client free limits = worker free limits");
const wp = /const FREE_PALETTES = (\[[^\]]*\])/.exec(wsrc); assert.deepEqual(C.FREE_PALETTES, JSON.parse(wp[1]), "client free palettes = worker free palettes");
console.log("ok   free limits + palettes identical to worker.js");

// ---- 2. exportLocks() gives exactly the features /api/export answers 402 with (format included); previewLocks() is the same without "format" ----
const mkDB = () => { const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  return { prepare(sql) { let args = []; const st = { bind(...a) { args = a; return st; }, async first() { return db.prepare(sql).get(...args) ?? null; }, async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; } }; };
const env = { DB: mkDB(), HASH_SALT: "x" };
let n = 0;
const serverFeatures = async (b) => {
  n++; const ip = "10." + (n >> 16 & 255) + "." + (n >> 8 & 255) + "." + (n & 255), dev = "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
  const r = await worker.fetch(new Request("https://t/api/export", { method: "POST", body: JSON.stringify(b), headers: { "cf-connecting-ip": ip, "x-device": dev } }), env);
  const j = await r.json(); return r.status === 402 ? j.features : r.status === 200 ? [] : (() => { throw new Error("unexpected " + r.status); })();
};
const base = { width: 32, height: 32, scale: 4, palette: "pico8", dither: "bayer", frames: 1, format: "png" };
const variants = [{}, { width: 64 }, { width: 65 }, { height: 512 }, { height: 513 }, { scale: 1 }, { scale: 4 }, { scale: 5 }, { scale: 16 }, { frames: 2 }, { frames: 40 }, { dither: "none" }, { dither: "floyd" },
  ...["auto8", "autoN", "pico8", "gameboy", "nes", "cga", "endesga32", "custom", "none"].map((palette) => ({ palette })),
  ...["png", "svg", "indexed", "palette", "stitch", "bead", "csv"].map((format) => ({ format }))];
let seed = 12345; const rnd = (a) => a[(seed = (seed * 1103515245 + 12345) >>> 0) % a.length];
for (let i = 0; i < 250; i++) variants.push({ width: rnd([8, 64, 65, 200]), height: rnd([8, 512, 513, 700]), scale: rnd([1, 4, 5, 8]), frames: rnd([1, 1, 2, 9]), palette: rnd(["auto8", "autoN", "pico8", "gameboy", "nes", "custom"]), dither: rnd(["none", "bayer", "floyd"]), format: rnd(["png", "png", "svg", "csv"]) });
for (const v of variants) {
  const c = { ...base, ...v }, s = { scale: c.scale, palette: c.palette, dither: c.dither };
  const d = { w: c.width, h: c.height, frames: c.frames, format: c.format };
  const mine = C.exportLocks(s, d, { isPro: false });
  const theirs = await serverFeatures({ width: c.width, height: c.height, scale: c.scale, palette: c.palette, dither: c.dither, frames: c.frames, kind: c.frames > 1 ? "sheet" : "single", format: c.format });
  assert.deepEqual(mine, theirs, "exportLocks vs /api/export for " + JSON.stringify(c));
  assert.deepEqual(C.previewLocks(s, d), theirs.filter((f) => f !== "format"), "previewLocks = export features minus format for " + JSON.stringify(c));
  assert.deepEqual(C.exportLocks(s, d, { isPro: true }), [], "Pro never locked");
}
console.log("ok   exportLocks == /api/export features (previewLocks = same minus format) on " + variants.length + " setting combinations");

// ---- 3. previewMark: Pro never, free+within limits+quota+status ok never, otherwise yes ----
const free = { scale: 4, palette: "auto8", dither: "none" }, dims = { w: 64, h: 64, frames: 1, format: "png" };
const OK = { isPro: false, remaining: 5, status: "ok" };
const M = (s, d, st) => C.previewMark({ ...free, ...s }, { ...dims, ...d }, st);
assert.equal(M({}, {}, OK).locked, false, "free, within limits, quota left: clean preview");
assert.equal(M({}, {}, { ...OK, remaining: 1 }).locked, false);
assert.equal(M({}, {}, { ...OK, remaining: null }).locked, false, "status ok but no number: quota does not lock by itself");
assert.equal(M({}, {}, { isPro: false, remaining: 5 }).locked, false, "status field absent (old callers): treated as ok");
assert.equal(M({}, {}, { ...OK, remaining: 0 }).why, "quota");
assert.equal(M({ palette: "nes" }, {}, { ...OK, remaining: 0 }).why, "quota", "quota message wins when both apply");
assert.equal(M({ palette: "nes" }, {}, OK).why, "pro");
assert.deepEqual(M({ palette: "nes", dither: "floyd" }, { w: 65, frames: 2, format: "svg" }, OK).features, ["width", "spritesheet", "palette", "dither"], "format is not a preview feature");
// format alone never watermarks the preview (svg / stitch / bead / csv / palette / indexed), while the export gate still lists it
for (const format of ["svg", "indexed", "palette", "stitch", "bead", "csv"]) { assert.equal(M({}, { format }, OK).locked, false, "preview stays clean for format=" + format); assert.deepEqual(C.exportLocks({ ...free }, { ...dims, format }, { isPro: false }), ["format"], "export gate still names format=" + format); }
// status unknown / failed: fail closed for free, never for Pro
for (const status of ["loading", "failed"]) { const m = M({}, {}, { isPro: false, remaining: 5, status }); assert.equal(m.locked, true, status + " locks"); assert.equal(m.why, "status"); assert.equal(M({}, {}, { isPro: true, remaining: null, status }).locked, false, "Pro known from an earlier answer stays clean while " + status); }
assert.equal(M({ palette: "nes", dither: "floyd", scale: 16 }, { w: 300, h: 900, frames: 9, format: "csv" }, { isPro: true, remaining: null, status: "ok" }).locked, false, "Pro: never");
assert.equal(M({}, {}, { isPro: true, remaining: 0, status: "ok" }).locked, false, "Pro with stale remaining 0: never");
for (const [s, d] of [[{ scale: 5 }, {}], [{ dither: "floyd" }, {}], [{ palette: "autoN" }, {}], [{}, { w: 65 }], [{}, { h: 513 }], [{}, { frames: 2 }]]) assert.equal(M(s, d, OK).locked, true, JSON.stringify([s, d]));
console.log("ok   previewMark: Pro / free-within-limits / locked / quota / status fail-closed / format ignored");

// ---- 4. drawing ----
const calls = [];
const ctx = { save() { calls.push(["save"]); }, restore() { calls.push(["restore"]); }, translate() {}, rotate(a) { calls.push(["rotate", a]); }, measureText: (t) => ({ width: t.length * 10 }),
  fillRect(x, y, w, h) { calls.push(["rect", x, y, w, h, this.fillStyle]); },
  strokeText(t, x, y) { calls.push(["stroke", t, x, y, this.strokeStyle, this.lineWidth]); }, fillText(t, x, y) { calls.push(["fill", t, x, y, this.fillStyle]); } };
const tiles = C.drawWatermark(ctx, 512, 512);
const strokes = calls.filter((c) => c[0] === "stroke"), fills = calls.filter((c) => c[0] === "fill"), rects = calls.filter((c) => c[0] === "rect");
assert.ok(tiles >= 20, "many tiles: " + tiles); assert.equal(strokes.length, tiles); assert.equal(fills.length, tiles);
assert.ok(strokes.every((c) => c[1] === "PIXELSNAP PRO" && /^rgba\(0,0,0,0\.\d+\)$/.test(c[4])), "dark outline");
assert.ok(fills.every((c) => c[1] === "PIXELSNAP PRO" && /^rgba\(255,255,255,0\.\d+\)$/.test(c[4])), "light fill");
const alpha = (st) => +/,(0\.\d+)\)/.exec(st)[1];
assert.ok(strokes.every((c) => alpha(c[4]) >= 0.7 && alpha(c[4]) <= 0.8) && fills.every((c) => alpha(c[4]) >= 0.7 && alpha(c[4]) <= 0.8), "strong text contrast (about 0.72 / 0.75)");
assert.ok(strokes.every((c) => c[5] >= 3), "thick outline");
// stripe layer: alternating light / dark, faint, non-integer period, +30 deg while the text is -30 deg
assert.ok(rects.length > 30, "many stripes " + rects.length);
assert.ok(rects.some((r) => /^rgba\(255,255,255,/.test(r[5])) && rects.some((r) => /^rgba\(0,0,0,/.test(r[5])), "light and dark stripes");
assert.ok(rects.every((r) => alpha(r[5]) >= 0.16 && alpha(r[5]) <= 0.22), "stripes at 0.16-0.22 alpha");
assert.ok(rects.every((r, i) => i === 0 || r[5] !== rects[i - 1][5]), "stripes alternate");
assert.ok(rects.every((r) => !Number.isInteger(r[3])), "non-integer stripe period (never aligned to sprite cells)");
const rot = calls.filter((c) => c[0] === "rotate").map((c) => c[1]);
assert.ok(rot[0] > 0 && rot[0] < Math.PI / 2, "stripes lean +30"); assert.ok(rot[0] + rot[1] < 0 && rot[0] + rot[1] > -Math.PI / 2, "text leans -30");
assert.equal(calls.filter((c) => c[0] === "save").length, calls.filter((c) => c[0] === "restore").length, "state restored");
assert.ok(C.drawWatermark({ ...ctx, measureText: undefined }, 40, 40) >= 1, "works without measureText and on tiny canvases");
{ const a = []; const c2 = { ...ctx, strokeText(t, x, y) { a.push(this.font); }, fillText() {} }; C.drawWatermark(c2, 128, 128); assert.ok(parseInt(/(\d+)px/.exec(a[0])[1]) >= 14, "thumbnail (128 px) text is not tiny: " + a[0]); }
console.log("ok   drawWatermark: " + tiles + " text tiles + " + rects.length + " stripes on 512x512, dark outline + light fill, diagonal");

// ---- 5. upscale for readable watermark on tiny sprites ----
assert.equal(C.previewFactor(32, 32, 512), 16); assert.equal(C.previewFactor(40, 40, 128), 4); assert.equal(C.previewFactor(600, 10, 512), 1); assert.equal(C.previewFactor(1, 1, 512), 512); assert.equal(C.previewFactor(1, 1, 4096), 2048); assert.ok(C.previewFactor(33, 17, 512) * 33 <= 2048);
const im = new ImageData(2, 2); im.data.set([1, 2, 3, 255, 4, 5, 6, 255, 7, 8, 9, 255, 0, 0, 0, 0]);
const up = C.upscaleNearest(im, 3); assert.equal(up.width, 6); assert.equal(up.height, 6);
const px = (x, y) => [...up.data.slice((y * 6 + x) * 4, (y * 6 + x) * 4 + 4)];
assert.deepEqual(px(0, 0), [1, 2, 3, 255]); assert.deepEqual(px(2, 2), [1, 2, 3, 255]); assert.deepEqual(px(3, 0), [4, 5, 6, 255]); assert.deepEqual(px(0, 5), [7, 8, 9, 255]); assert.deepEqual(px(5, 5), [0, 0, 0, 0]);
assert.equal(C.upscaleNearest(im, 1), im);
console.log("ok   nearest-neighbour upscale");

// ---- 6. guards on the wiring in app.js ----
// the visible result canvases (#out + frame thumbnails) are painted in exactly one place: paintCanvas(), which watermarks locked frames
assert.equal([...app.matchAll(/\$\("out"\)/g)].length, 1, "#out is only referenced by paintPreview()");
assert.ok(app.includes('paintCanvas($("out"), results[0], m.locked, 512)'));
const rd = app.slice(app.indexOf("  function render() {"), app.indexOf("  function currentMark()"));
assert.ok(rd.includes("paintPreview()") && !/putImageData/.test(rd), "render() delegates all painting (no putImageData in render)");
const pc = app.slice(app.indexOf("  function paintCanvas("), app.indexOf("  function paintPreview()"));
assert.ok(/if \(!locked\) \{[^}]*putImageData\(im[^}]*return; \}/.test(pc) && /drawWatermark\(x, c\.width, c\.height\)/.test(pc), "clean pixels only on the unlocked path; locked path draws the watermark");
assert.ok(!/toDataURL|toBlob\(/.test(pc), "no export from the preview canvas");
// every state change repaints: status (plan / quota), scale slider, quota after export (ok + 429), controls via render(); format is NOT a preview input
assert.match(app, /passOffer = j\.pass_offer \|\| null; updateFormat\(\); paintPreview\(\);/, "statusOk repaints");
assert.match(app, /isPro = j\.plan === "pro"; quotaLeft = [^;]+;/, "statusOk sets plan + quota");
assert.ok(!/format is part of the Pro check/.test(app), "no format-driven repaint");
assert.match(app, /if \(id !== "scale"\) schedule\(\); else paintPreview\(\);/, "scale slider repaints");
assert.match(app, /_status === 429\) \{ quotaLeft = 0;[^}]*paintPreview\(\)/, "429 -> locked at once");
assert.match(app, /j\.plan !== "pro" && typeof j\.remaining === "number"\) \{ quotaLeft = j\.remaining;[^}]*paintPreview\(\)/, "export success -> quota repaint");
// status handling: fail closed + retry with backoff + freshness checks
assert.match(app, /var statusState = "loading", lastStatusAt = 0/, "status state starts at loading (locked)");
assert.match(app, /j\._status !== 200 \|\| \(j\.plan !== "free" && j\.plan !== "pro"\)\) throw/, "non-200 / bad body counts as failure");
assert.match(app, /function statusFail\(\) \{\s*statusState = "failed";[^]*?setTimeout\(refreshStatus, STATUS_BACKOFF\[/, "failure -> failed state + retry timer");
assert.match(app, /var STATUS_BACKOFF = \[5000, 15000, 30000\]/, "backoff 5s, 15s, 30s (capped)");
assert.match(app, /statusState = "ok"; lastStatusAt = Date\.now\(\); statusFails = 0; clearTimeout\(statusRetry\);/, "success clears retry + stamps time");
assert.match(app, /document\.addEventListener\("visibilitychange", recheckStatus\)/); assert.match(app, /window\.addEventListener\("focus", recheckStatus\)/);
assert.match(app, /Date\.now\(\) - lastStatusAt > 5000\) refreshStatus/, "focus / visibility debounce 5 s");
assert.match(app, /setInterval\(function \(\) \{ if \(document\.visibilityState === "visible" && !isPro && \(quotaLeft === null \|\| quotaLeft > 0\)\) refreshStatus\(\); \}, 60000\)/, "60 s poll while visible, free, quota left");
assert.match(app, /!isPro && !m\.locked && !statusReq && Date\.now\(\) - lastStatusAt > 30000\) refreshStatus\(\)/, "stale (>30 s) quota re-checked before relying on an unlocked preview");
// the hint is cached by a key and returns early when it did not change
assert.match(app, /var key = hide \? "hidden" : \[[^\]]*statusState, CUR\]\.join\("\|"\);\s*if \(key === wmKey\) return;/, "showWmHint returns early on an unchanged key");
assert.match(app, /j\.plan !== "pro" && typeof j\.remaining === "number"\) \{ quotaLeft = j\.remaining;[^}]*paintPreview\(\)/, "export success -> quota repaint");
assert.ok(app.includes('$("wmHint")'), "hint element used");
console.log("ok   wiring guards");

// ---- 7. custom-domain fix intact; hint element + i18n on every localized page ----
assert.ok(wsrc.includes('const origin = "https://pixelsnap.indiepixeltools.com"'), "custom domain origin intact");
for (const p of ["/app", "/zh-tw/app", "/ja/app", "/es/app", "/pt-br/app", "/de/app"]) {
  const r = await worker.fetch(new Request("https://t" + p, { headers: { "cf-connecting-ip": "9.9.9.9" } }), env), h = await r.text();
  assert.ok(/<p class="wmhint" id="wmHint" role="status" hidden><\/p><canvas id="out">/.test(h), p + " has the (hidden) watermark hint before #out");
}
console.log("ok   custom domain intact, #wmHint on 6 locales");
console.log("watermark tests passed");
