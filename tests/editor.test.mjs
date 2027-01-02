// Pixel editor core: flood fill, undo/redo history, palette-constrained colour, line, and the wiring that sends edited pixels to every export.
// node tests/editor.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const coreStart = src.indexOf("  // ---------------- palettes"), coreEnd = src.indexOf("  var sources = []");
const a = src.indexOf("  // ---------------- pixel editor core"), b = src.indexOf("  // ---------------- end pixel editor core");
assert.ok(coreStart >= 0 && coreEnd > coreStart && a >= 0 && b > a, "markers found in app.js.txt");
const E = new Function(src.slice(coreStart, coreEnd) + src.slice(a, b) + "\nreturn { edFill, edConstrain, edHistory, edClone, edEqual, edLine, nearest, edRect, edZoomStep, edFitZoom, edSnapPalette };")();

const img = (w, h, f) => { const im = new ImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y), i = (y * w + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = c[3] ?? 255; } return im; };
const at = (im, x, y) => Array.from(im.data.slice((y * im.width + x) * 4, (y * im.width + x) * 4 + 4));
let n = 0;
const ok = (m) => { n++; console.log("ok   " + m); };

// ---- flood fill
{
  // 5x3: left 2 columns red, a wall of blue in column 2, right side red again (not connected to the left)
  const im = img(5, 3, (x) => (x < 2 ? [255, 0, 0] : x === 2 ? [0, 0, 255] : [255, 0, 0]));
  const c = E.edFill(im.data, 5, 3, 0, 0, [0, 255, 0, 255]);
  assert.equal(c, 6, "fills the 2x3 connected red area");
  assert.deepEqual(at(im, 1, 2), [0, 255, 0, 255]);
  assert.deepEqual(at(im, 2, 1), [0, 0, 255, 255], "wall untouched");
  assert.deepEqual(at(im, 4, 1), [255, 0, 0, 255], "same colour behind the wall is not filled (4-way connectivity)");
  ok("flood fill: connected area only, stops at a different colour");
}
{
  // diagonal touch is not connected
  const im = img(3, 3, (x, y) => (x === y ? [1, 1, 1] : [2, 2, 2]));
  assert.equal(E.edFill(im.data, 3, 3, 0, 0, [9, 9, 9, 255]), 1);
  ok("flood fill: diagonal neighbours are not connected");
}
{
  // transparent pixels count as one region regardless of their hidden RGB
  const im = img(4, 2, (x, y) => (x < 2 ? [x * 50, y * 30, 7, 0] : [5, 5, 5, 255]));
  assert.equal(E.edFill(im.data, 4, 2, 0, 0, [10, 20, 30, 255]), 4, "fills all transparent pixels");
  assert.deepEqual(at(im, 1, 1), [10, 20, 30, 255]);
  assert.deepEqual(at(im, 2, 0), [5, 5, 5, 255]);
  // fill with transparent = erase the region
  assert.equal(E.edFill(im.data, 4, 2, 0, 0, [0, 0, 0, 0]), 4);
  assert.equal(at(im, 1, 0)[3], 0);
  ok("flood fill: transparency handled, fill to transparent erases");
}
{
  const im = img(3, 3, () => [4, 4, 4]);
  assert.equal(E.edFill(im.data, 3, 3, 1, 1, [4, 4, 4, 255]), 0, "same colour: nothing changes");
  assert.equal(E.edFill(im.data, 3, 3, -1, 1, [0, 0, 0, 255]), 0, "outside: nothing");
  assert.equal(E.edFill(im.data, 3, 3, 3, 1, [0, 0, 0, 255]), 0, "outside: nothing");
  ok("flood fill: no-op when the colour is unchanged or the point is outside");
}
{
  // big area does not overflow the call stack (iterative)
  const im = img(256, 256, () => [0, 0, 0]);
  assert.equal(E.edFill(im.data, 256, 256, 5, 5, [1, 2, 3, 255]), 256 * 256);
  ok("flood fill: 256x256 area filled iteratively");
}

// ---- undo / redo history
{
  const h = E.edHistory(3);
  assert.equal(h.canUndo(), false); assert.equal(h.canRedo(), false);
  assert.equal(h.undo("x"), null);
  h.push("a"); h.push("b");
  assert.deepEqual(h.depth(), [2, 0]);
  assert.equal(h.undo("c"), "b");
  assert.equal(h.undo("b"), "a");
  assert.equal(h.canUndo(), false);
  assert.equal(h.redo("a"), "b");
  assert.equal(h.redo("b"), "c");
  assert.equal(h.canRedo(), false);
  h.undo("c");
  h.push("b2"); // a new edit after undo drops the redo branch
  assert.equal(h.canRedo(), false);
  h.clear(); assert.deepEqual(h.depth(), [0, 0]);
  const lim = E.edHistory(3);
  ["1", "2", "3", "4"].forEach((s) => lim.push(s));
  assert.deepEqual(lim.depth(), [3, 0], "history is capped");
  assert.equal(lim.undo("5"), "4");
  ok("undo/redo stack: order, redo cleared by a new edit, clear, size cap");
}
{
  const im = img(2, 2, () => [1, 2, 3]);
  const c = E.edClone(im);
  assert.ok(E.edEqual(im, c));
  c.data[0] = 9;
  assert.equal(im.data[0], 1, "clone is independent");
  assert.ok(!E.edEqual(im, c));
  ok("snapshots are independent copies");
}

// ---- palette-constrained colour
{
  const pal = [[0, 0, 0], [255, 0, 0], [0, 255, 0], [255, 255, 255]];
  assert.deepEqual(E.edConstrain([250, 10, 5], pal, false), [255, 0, 0], "snaps to nearest palette colour");
  assert.deepEqual(E.edConstrain([250, 10, 5], pal, true), [250, 10, 5], "any colour keeps the chosen colour");
  assert.deepEqual(E.edConstrain([250, 10, 5], null, false), [250, 10, 5], "no palette: unchanged");
  assert.deepEqual(E.edConstrain([120, 250, 3], pal, false), [0, 255, 0]);
  ok("palette-constrained colour: nearest palette colour unless any colour is allowed");
}

// ---- line
{
  assert.deepEqual(E.edLine(0, 0, 3, 0), [[0, 0], [1, 0], [2, 0], [3, 0]]);
  const d = E.edLine(2, 2, 0, 0);
  assert.deepEqual(d[0], [2, 2]); assert.deepEqual(d[d.length - 1], [0, 0]); assert.equal(d.length, 3);
  ok("line: Bresenham endpoints and length");
}

// ---- wiring: edits live in results[], which every export reads; re-conversion asks before discarding
{
  assert.match(src, /var fresh = processAll\(\);\s*var edDecision = edBeforeRender\(fresh\);\s*if \(edDecision === false\) return;\s*if \(edDecision === "keep"\) \{ edKeepRender\(\); return; \}\s*results = fresh;/, "render keeps manual edits when the conversion is unchanged");
  assert.ok(!/window\.confirm|[^.]\bconfirm\(T\(/.test(src), "no browser confirm() anywhere");
  assert.match(src, /edAskDiscard\(function \(yes\)/, "re-conversion asks in the in-site dialog before discarding edits");
  assert.match(src, /edMake\("dialog", \{ class: "ps-dialog ed-dialog"/, "discard dialog is a styled in-site <dialog>");
  const exp = src.slice(src.indexOf('$("export").addEventListener("click"'), src.indexOf('["width", "height", "ncol", "scale"].forEach(function (id) { if (!$(id)) return; $(id).addEventListener("input", function () { $({ width'));
  assert.ok(exp.includes('api("/api/export"'), "export still asks /api/export");
  assert.ok(exp.includes('j.plan === "pro" ? results : results.map(function (im) { return edSnapPalette(im, lastPal); })'), "free exports snap off-palette colours to the selected palette");
  assert.ok(exp.includes("scaled(exResults[0], k)"), "PNG export reads the export copy of results[0]");
  assert.ok(exp.includes("layoutSheet(exResults,"), "sprite sheet export reads the export copy of results");
  assert.ok(src.includes("var im = fmtImage(fmt, (src || results)[0], s)"), "SVG / indexed / palette / chart / CSV exports read the export copy of results[0]");
  assert.ok(exp.includes("exportFormat(fmt, s, cjk, exResults)"), "Pro formats get the export copy");
  assert.ok(!/edExport|skipQuota|noCount/.test(src), "no separate export path for edited images");
  // the editor never paints the visible result canvas itself and never puts clean locked pixels on screen
  const ed = src.slice(src.indexOf("  // ---------------- pixel editor (manual"), src.indexOf("  // ---------------- end pixel editor ----------------"));
  assert.ok(!ed.includes('$("out")'), "editor does not touch #out directly");
  assert.ok(ed.includes("paintCanvas(pic, im, locked, "), "editor canvas uses the same watermark decision as the preview");
  ok("wiring: edited results feed every export through the same /api/export call; discard warning present");
}
// ---- 8-way flood fill
{
  const im = img(3, 3, (x, y) => (x === y ? [1, 1, 1] : [2, 2, 2]));
  assert.equal(E.edFill(im.data, 3, 3, 0, 0, [9, 9, 9, 255], 8), 3, "8-way fill crosses diagonal neighbours");
  assert.deepEqual(at(im, 2, 2), [9, 9, 9, 255]);
  const im2 = img(5, 3, (x) => (x < 2 ? [255, 0, 0] : x === 2 ? [0, 0, 255] : [255, 0, 0]));
  assert.equal(E.edFill(im2.data, 5, 3, 0, 0, [0, 255, 0, 255], 8), 6, "8-way fill still stops at a wall");
  ok("flood fill: 8-way option connects diagonals but not across other colours");
}

// ---- rectangle
{
  const key = (pts) => pts.map((p) => p.join(",")).sort().join(" ");
  const o = E.edRect(3, 3, 1, 1, false);
  assert.equal(o.length, 8, "outline of a 3x3 rectangle has 8 pixels");
  assert.ok(!key(o).includes("2,2"), "outline leaves the centre empty");
  const fl = E.edRect(1, 1, 3, 3, true);
  assert.equal(fl.length, 9, "filled 3x3 rectangle has 9 pixels");
  assert.deepEqual(E.edRect(4, 4, 4, 4, false), [[4, 4]], "single-pixel rectangle");
  assert.equal(E.edRect(0, 2, 3, 2, false).length, 4, "flat rectangle is a line");
  ok("rectangle: outline and filled, any drag direction");
}

// ---- integer zoom
{
  assert.equal(E.edZoomStep(3, 1), 4); assert.equal(E.edZoomStep(3, -1), 2);
  assert.equal(E.edZoomStep(1, -1), 1, "never below 1x");
  assert.equal(E.edZoomStep(64, 1), 64, "capped at 64x");
  assert.equal(E.edZoomStep(2.5, 1), 3); assert.equal(E.edZoomStep(2.5, -1), 2);
  assert.equal(E.edFitZoom(32, 32, 500, 300), 9, "fit picks the largest integer that fits");
  assert.equal(E.edFitZoom(64, 64, 100, 100), 1);
  assert.equal(E.edFitZoom(400, 400, 300, 300), 1, "fit never goes below 1x");
  assert.ok(Number.isInteger(E.edFitZoom(48, 30, 777, 333)));
  ok("zoom: integer steps and largest integer fit");
}

// ---- free-plan palette snap
{
  const pal = [[0, 0, 0], [255, 255, 255], [255, 0, 0]];
  const im = img(3, 1, (x) => (x === 0 ? [250, 5, 5] : x === 1 ? [255, 255, 255] : [10, 10, 10, 0]));
  const out = E.edSnapPalette(im, pal);
  assert.deepEqual(at(out, 0, 0), [255, 0, 0, 255], "off-palette colour becomes the nearest palette colour");
  assert.deepEqual(at(out, 1, 0), [255, 255, 255, 255], "palette colour unchanged");
  assert.equal(at(out, 2, 0)[3], 0, "transparent stays transparent");
  assert.deepEqual(at(im, 0, 0), [250, 5, 5, 255], "input image is not modified");
  ok("free export snap: off-palette colours snap to the selected palette");
}

// ---- review fixes present in the client
{
  assert.match(src, /\[1, 2, 3, 4, 5, 6, 7, 8\]\.forEach/, "brush sizes 1-8");
  assert.match(src, /\["rect", T\("Rectangle"/, "rectangle tool");
  assert.match(src, /r: "rect"/, "R shortcut selects the rectangle");
  assert.match(src, /\["y", T\("Top-bottom \(Y\)"/, "mirror Y option");
  assert.match(src, /\["xy", T\("Both \(X \+ Y\)"/, "mirror XY option");
  assert.match(src, /"fill8"/, "8-way fill toggle");
  assert.match(src, /function edStraightTo/, "Shift+drag straight line");
  assert.match(src, /ED\.anyBox\.disabled = !isPro/, "any colour disabled for free users");
  assert.match(src, /aria-live": "polite"/, "status text is a live region");
  const cn = readFileSync(new URL("../src/seo-dec28-app-cn.js", import.meta.url), "utf8");
  assert.ok(cn.includes("撤销") && !cn.includes("复原"), "zh-CN uses 撤销 for undo");
  assert.ok(cn.includes("还原为转换结果"), "zh-CN reset label");
  assert.ok(src.includes('T("Undo", "復原")') && src.includes("還原成轉換結果"), "zh-TW uses 復原 for undo and 還原成轉換結果 for reset");
  ok("review fixes: brush 1-8, rectangle, mirror Y/XY, 8-way fill, Shift line, Pro-only any colour, undo wording");
}
console.log("editor tests passed (" + n + ")");
