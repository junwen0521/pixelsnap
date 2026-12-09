// Generates src/static/og.png.b64.txt (1200x630 social preview, drawn in pixel-art style). node tools/make-og.mjs
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
const W = 1200, H = 630, px = new Uint8Array(W * H * 3);
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rect = (x, y, w, h, c) => { const [r, g, b] = hex(c); for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) { const o = (j * W + i) * 3; px[o] = r; px[o + 1] = g; px[o + 2] = b; } };
const F = {
A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.", C: ".####|#....|#....|#....|#....|#....|.####",
D: "####.|#...#|#...#|#...#|#...#|#...#|####.", E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
G: ".####|#....|#....|#.###|#...#|#...#|.###.", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#", I: "#####|..#..|..#..|..#..|..#..|..#..|#####",
K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####", M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
N: "#...#|##..#|#.#.#|#..##|#...#|#...#|#...#", O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#", S: ".####|#....|#....|.###.|....#|....#|####.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..", "+": "..#..|..#..|#####|..#..|..#..|.....|.....", " ": ".....|.....|.....|.....|.....|.....|....."
};
const text = (s, x, y, k, c) => { for (const ch of s) { const g = (F[ch] || F[" "]).split("|"); g.forEach((row, j) => [...row].forEach((v, i) => { if (v === "#") rect(x + i * k, y + j * k, k, k, c); })); x += 6 * k; } };
rect(0, 0, W, H, "#1d1b2e");
for (let j = 0; j < H / 30; j++) for (let i = 0; i < W / 30; i++) if ((i + j) % 2 === 0) rect(i * 30, j * 30, 30, 30, "#201e33");
rect(0, 0, W, 12, "#ff5d8f"); rect(0, H - 12, W, 12, "#43d9ad");
const cols = ["#ff5d8f", "#ffd166", "#43d9ad", "#43d9ad", "#1d1b2e", "#ff5d8f", "#ffd166", "#ff5d8f", "#43d9ad"];
for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { rect(90 + i * 80, 190 + j * 80, 72, 72, cols[j * 3 + i]); }
rect(90 + 80, 190 + 80, 72, 72, "#16141f");
text("PIXELSNAP", 400, 170, 14, "#ffd166");
text("FIX AI PIXEL ART", 400, 320, 6, "#ece8f5");
text("PALETTES + SPRITE SHEETS", 400, 392, 5, "#ece8f5");
text("FREE IN YOUR BROWSER", 400, 462, 5, "#43d9ad");
// PNG encode
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1); }
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xFFFFFFFF; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); const o = Buffer.alloc(4); o.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([o, b, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
mkdirSync(new URL("../src/static/", import.meta.url), { recursive: true });
writeFileSync(new URL("../src/static/og.png.b64.txt", import.meta.url), png.toString("base64"));
writeFileSync(new URL("../og-preview.png", import.meta.url), png);
console.log("og.png bytes", png.length);
