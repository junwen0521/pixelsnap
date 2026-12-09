// Real AI-generated pixel art (GPT-4o etc.) from github.com/KennethJAllen/proper-pixel-art (MIT).
// Downloads the images, runs PixelSnap's grid fix and compares the cell count with that project's
// published result (its result.png files are drawn at 5 px per cell). Needs network + python3 with Pillow.
// node tests/real-images.test.mjs
import { loadCore } from "./harness.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
const C = loadCore(), dir = tmpdir() + "/pixelsnap-real"; mkdirSync(dir, { recursive: true });
const BASE = "https://raw.githubusercontent.com/KennethJAllen/proper-pixel-art/main/assets/";
const cases = [["bat", 27, 28], ["ash", 51, 58], ["demon", 62, 61], ["blob", 30, 29], ["pumpkin", 53, 58]];
function load(path, jpegQ) {
  const py = "import sys,io;from PIL import Image\nim=Image.open(sys.argv[1]).convert('RGBA')\nq=int(sys.argv[2])\nif q:\n  bg=Image.new('RGB',im.size,(255,255,255));bg.paste(im,mask=im.split()[3]);b=io.BytesIO();bg.save(b,'JPEG',quality=q);im=Image.open(b).convert('RGBA')\ns=min(1,1024/max(im.size))\nif s<1: im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)\nsys.stdout.buffer.write(im.width.to_bytes(4,'little')+im.height.to_bytes(4,'little')+im.tobytes())";
  const out = execFileSync("python3", ["-c", py, path, String(jpegQ || 0)], { maxBuffer: 1 << 28 });
  const w = out.readUInt32LE(0), h = out.readUInt32LE(4), img = new ImageData(w, h); img.data.set(out.subarray(8, 8 + w * h * 4)); return img;
}
let fails = 0;
for (const [name, rw, rh] of cases) {
  const f = dir + "/" + name + ".png";
  if (!existsSync(f)) { const r = await fetch(BASE + name + "/" + name + ".png"); if (!r.ok) { console.log("skip", name, r.status); continue; } writeFileSync(f, new Uint8Array(await r.arrayBuffer())); }
  for (const q of [0, 60]) {
    const img = load(f, q), t0 = performance.now(), g = C.detectGrid(img), ms = performance.now() - t0;
    if (!g) { console.log("FAIL", name, q ? "jpeg" + q : "png", "no grid"); fails++; continue; }
    const out = C.gridResample(img, img.width, img.height, g.x, g.y);
    const ok = Math.abs(out.width - rw) <= Math.max(2, rw * 0.08) && Math.abs(out.height - rh) <= Math.max(2, rh * 0.08);
    console.log((ok ? "ok  " : "FAIL") + " " + name + (q ? " jpeg q" + q : " png") + ": " + out.width + "x" + out.height + " (reference " + rw + "x" + rh + ", cell " + g.x.p.toFixed(2) + " px, " + ms.toFixed(0) + " ms)");
    if (!ok) fails++;
  }
}
if (fails) { console.log(fails + " real-image case(s) off"); process.exit(1); }
console.log("real-image tests passed");
