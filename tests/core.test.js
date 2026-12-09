// Synthetic "fake AI pixel art": known grid, fractional cell size, drift, blur, JPEG-like noise.
// node tests/core.test.js            (runs a matrix of cell sizes / offsets)
import { loadCore } from "./harness.mjs";
import assert from "node:assert/strict";
const C = loadCore();
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
function fake(P, O, tw, th, { drift = 0, noise = 10, blur = true } = {}) {
  const pal = C.PALETTES.endesga32, truth = [];
  for (let i = 0; i < tw * th; i++) truth.push(pal[Math.floor(rnd() * pal.length)]);
  const W = Math.ceil(O + tw * P) + 4, H = Math.ceil(O + th * P) + 4, img = new ImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + Math.sin(y / H * Math.PI) * drift; // slowly drifting columns
    const cx = Math.min(tw - 1, Math.max(0, Math.floor((px - O) / P))), cy = Math.min(th - 1, Math.max(0, Math.floor((y - O) / P)));
    const c = truth[cy * tw + cx], i = (y * W + x) * 4;
    for (let k = 0; k < 3; k++) img.data[i + k] = c[k] + (rnd() * 2 - 1) * noise;
    img.data[i + 3] = 255;
  }
  if (blur) { const d = img.data, s = new Uint8ClampedArray(d); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) for (let k = 0; k < 3; k++) { const i = (y * W + x) * 4 + k; d[i] = (s[i] * 2 + s[i - 4] + s[i + 4]) / 4; } }
  return { img, truth, tw, th };
}
let fails = 0;
for (const [P, O, tw, th, opt] of [[10.6, 3, 20, 15], [12.6, 5, 48, 48], [7.3, 1, 40, 30], [16.4, 9, 30, 30, { noise: 20 }], [24.8, 0, 20, 20], [12.6, 5, 48, 48, { drift: 3 }], [4, 0, 64, 64, { blur: false }]]) {
  const { img, truth } = fake(P, O, tw, th, opt);
  const g = C.detectGrid(img);
  const name = "P=" + P + " O=" + O + " " + tw + "x" + th + " " + JSON.stringify(opt || {});
  if (!g) { console.log("FAIL no grid", name); fails++; continue; }
  const out = C.gridResample(img, img.width, img.height, g.x, g.y); C.quantize(out, C.PALETTES.endesga32, "none");
  let ok = 0, tot = 0;
  for (let cy = 0; cy < Math.min(th, out.height); cy++) for (let cx = 0; cx < Math.min(tw, out.width); cx++) { tot++; const i = (cy * out.width + cx) * 4, c = truth[cy * tw + cx]; if (out.data[i] === c[0] && out.data[i + 1] === c[1] && out.data[i + 2] === c[2]) ok++; }
  const sizeOk = Math.abs(out.width - tw) <= 1 && Math.abs(out.height - th) <= 1, acc = ok / tot;
  console.log((sizeOk && acc > 0.9 ? "ok  " : "FAIL") + " " + name + " -> grid " + g.x.p.toFixed(2) + "/" + g.y.p.toFixed(2) + " out " + out.width + "x" + out.height + " match " + (acc * 100).toFixed(1) + "%");
  if (!(sizeOk && acc > 0.9)) fails++;
}
// determinism of auto palette
const { img } = fake(10, 0, 20, 20);
const a = JSON.stringify(C.kmeans([img], 8)), b = JSON.stringify(C.kmeans([img], 8));
assert.equal(a, b, "k-means must be deterministic"); console.log("ok   k-means deterministic");
// a smooth gradient has no grid
const grad = new ImageData(300, 200); for (let i = 0; i < 300 * 200; i++) { grad.data[i * 4] = i % 300; grad.data[i * 4 + 1] = (i / 300) | 0; grad.data[i * 4 + 3] = 255; }
assert.equal(C.detectGrid(grad), null, "gradient must not produce a grid"); console.log("ok   gradient -> no grid");
// sprite sheet layout, trim, padding, engine files, zip
const fr = [0, 1, 2].map(() => { const f = new ImageData(10, 8); for (let y = 2; y < 6; y++) for (let x = 3; x < 7; x++) { const i = (y * 10 + x) * 4; f.data[i] = 255; f.data[i + 3] = 255; } return f; });
const L = C.layoutSheet(fr, { scale: 2, padding: 2, trim: true });
assert.equal(L.fw, 8); assert.equal(L.fh, 8); assert.equal(L.cols, 2); assert.equal(L.sheet.width, 2 * 8 + 2); assert.deepEqual(L.rects[1], { x: 10, y: 0, w: 8, h: 8 });
const tres = C.godotTres(L, "pixelsnap_sheet", 10);
assert.match(tres, /^\[gd_resource type="SpriteFrames" load_steps=5 format=3\]/); assert.match(tres, /region = Rect2\(10, 0, 8, 8\)/);
const aj = JSON.parse(C.asepriteJson(L, "pixelsnap_sheet", 10, "https://x")); assert.equal(aj.frames.length, 3); assert.equal(aj.meta.size.w, 18); assert.equal(aj.frames[0].duration, 100);
console.log("ok   sheet layout / trim / padding / .tres / Aseprite JSON");
if (typeof Blob !== "undefined") {
  const z = C.zip([{ name: "a.txt", data: "hello" }, { name: "b.bin", data: new Uint8Array([1, 2, 3]) }]);
  const u = new Uint8Array(await z.arrayBuffer());
  const { execFileSync } = await import("node:child_process"); const { writeFileSync } = await import("node:fs"); const { tmpdir } = await import("node:os");
  const f = tmpdir() + "/ps-zip-test.zip"; writeFileSync(f, u);
  const r = execFileSync("python3", ["-c", "import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(z.namelist(), z.read('a.txt'))", f]).toString().trim();
  assert.match(r, /hello/); console.log("ok   zip readable by python zipfile: " + r);
}
if (fails) { console.log(fails + " grid case(s) failed"); process.exit(1); }
console.log("core tests passed");
