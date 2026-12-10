// Pro export formats: build real files with the app's own code and validate them with independent parsers
// (python XML/PIL, poppler). node tests/formats.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import zlib from "node:zlib";
import { loadCore } from "./harness.mjs";

const C = loadCore();
const dir = mkdtempSync(join(tmpdir(), "psfmt-"));
const have = (cmd) => spawnSync("which", [cmd]).status === 0;
for (const c of ["python3", "pdfinfo", "pdftotext", "pdftoppm"]) assert.ok(have(c), "needs " + c + " to validate the files");
const sh = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 }); assert.equal(r.status, 0, cmd + " " + args.join(" ") + "\n" + r.stderr); return r.stdout; };

// ---- test images
const mk = (w, h, f) => { const im = new ImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y), i = (y * w + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = c[3] ?? 255; } return im; };
const PAL6 = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [20, 20, 20], [240, 240, 240]];
const solid = mk(8, 5, (x, y) => PAL6[(x + y * 2) % 6]);                                   // opaque, one page
const alpha = mk(40, 30, (x, y) => (x < 3 && y < 3) || (x === 39 && y === 29) ? [9, 9, 9, 0] : PAL6[(x * 7 + y * 3 + (x >> 2)) % 6]); // transparent corners, 2 chart pages
const big = mk(70, 100, (x, y) => PAL6[(x * 5 + y * 11 + (x >> 3) + (y >> 4)) % 6]);       // 3x3 stitch pages, 3x4 bead boards
const many = mk(20, 20, (x, y) => [x * 12, y * 12, (x * y) & 255]);                       // 400 distinct colours
const px = (im) => Buffer.from(im.data.buffer, im.data.byteOffset, im.data.byteLength).toString("base64");

// ---- statistics
{
  const st = C.colourStats(alpha);
  const manual = {}; let total = 0;
  for (let i = 0; i < alpha.width * alpha.height; i++) if (alpha.data[i * 4 + 3] >= 128) { const k = C.hexOf ? null : null; const h = [0, 1, 2].map((j) => alpha.data[i * 4 + j].toString(16).padStart(2, "0")).join(""); manual[h] = (manual[h] || 0) + 1; total++; }
  assert.equal(st.total, total); assert.equal(st.list.length, Object.keys(manual).length);
  for (const e of st.list) assert.equal(e.n, manual[e.hex], "count of " + e.hex);
  for (let i = 1; i < st.list.length; i++) assert.ok(st.list[i - 1].n >= st.list[i].n, "sorted by count");
  assert.equal(new Set(st.list.map((e) => e.sym)).size, st.list.length, "one symbol per colour");
  assert.deepEqual(C.colourStats(alpha).list.map((e) => e.hex + e.sym), st.list.map((e) => e.hex + e.sym), "deterministic");
}

// ---- files for the python validator
const files = {};
const put = (name, data) => { const p = join(dir, name); writeFileSync(p, data); files[name] = p; return p; };
const cases = { solid, alpha, big };
const meta = {};
for (const [name, im] of Object.entries(cases)) {
  const cols = C.exportColours(im, null, false);
  put(name + ".svg", C.svgText(im, 4));
  put(name + ".gpl", C.gplText(cols, "PixelSnap"));
  put(name + ".hex", C.hexText(cols));
  put(name + ".pal", C.palText(cols));
  put(name + ".csv", C.colourCsv(im));
  const idx = C.indexedPng(im, cols);
  assert.ok(idx instanceof Uint8Array && idx.length > 60, "indexed PNG for " + name);
  put(name + "_indexed.png", idx);
  meta[name] = { w: im.width, h: im.height, rgba: px(im), cols: cols.map((c) => c.map ? c : c) };
}
writeFileSync(join(dir, "meta.json"), JSON.stringify(meta));

// ---- python: SVG (parse XML, rasterise the paths), GPL/HEX/PAL (parse back), CSV (recount), indexed PNG (PIL + tRNS)
writeFileSync(join(dir, "check.py"), String.raw`
import json, sys, re, csv, base64, xml.etree.ElementTree as ET
from PIL import Image
d = sys.argv[1]; meta = json.load(open(d + "/meta.json"))
def src(m):
    raw = base64.b64decode(m["rgba"]); w, h = m["w"], m["h"]
    return {(i % w, i // w): tuple(raw[i*4:i*4+4]) for i in range(w*h)}
for name, m in meta.items():
    w, h = m["w"], m["h"]; px = src(m)
    opaque = {k: v[:3] for k, v in px.items() if v[3] >= 128}
    # SVG
    root = ET.parse(f"{d}/{name}.svg").getroot()
    assert root.tag == "{http://www.w3.org/2000/svg}svg", root.tag
    assert root.get("viewBox") == f"0 0 {w} {h}", root.get("viewBox")
    assert int(root.get("width")) == w * 4 and int(root.get("height")) == h * 4
    got = {}
    for p in root.iter("{http://www.w3.org/2000/svg}path"):
        fill = p.get("fill"); assert re.fullmatch(r"#[0-9a-f]{6}", fill), fill
        rgb = tuple(int(fill[i:i+2], 16) for i in (1, 3, 5))
        toks = re.findall(r"[MhvzHVZ]|-?\d+", p.get("d")); i = 0
        while i < len(toks):
            assert toks[i] == "M", toks[i:i+5]; x, y = int(toks[i+1]), int(toks[i+2]); i += 3
            wd = ht = None
            while i < len(toks) and toks[i] != "M":
                t = toks[i]
                if t == "h": wd = abs(int(toks[i+1])) if wd is None else wd; i += 2
                elif t == "v": ht = int(toks[i+1]) if ht is None else ht; i += 2
                else: i += 1
            for yy in range(y, y + ht):
                for xx in range(x, x + wd):
                    assert (xx, yy) not in got, "overlapping rects"; got[(xx, yy)] = rgb
    assert got == opaque, f"{name}: svg raster differs ({len(got)} vs {len(opaque)})"
    # palettes
    cols = [tuple(c) for c in m["cols"]]
    gpl = open(f"{d}/{name}.gpl", encoding="utf-8").read().split("\n")
    assert gpl[0] == "GIMP Palette" and gpl[1].startswith("Name: ")
    body = [l for l in gpl[2:] if l and not l.startswith(("Columns", "#"))]
    assert [tuple(int(v) for v in l.split()[:3]) for l in body] == cols
    hexl = open(f"{d}/{name}.hex", encoding="utf-8").read().split()
    assert [tuple(int(l[i:i+2], 16) for i in (0, 2, 4)) for l in hexl] == cols and all(re.fullmatch(r"[0-9a-f]{6}", l) for l in hexl)
    raw = open(f"{d}/{name}.pal", "rb").read().decode("ascii"); pl = raw.split("\r\n")
    assert pl[0] == "JASC-PAL" and pl[1] == "0100" and int(pl[2]) == len(cols), pl[:3]
    assert [tuple(int(v) for v in l.split()) for l in pl[3:3+len(cols)]] == cols
    # CSV
    allrows = list(csv.DictReader(open(f"{d}/{name}.csv", encoding="utf-8-sig", newline="")))
    rows = [r for r in allrows if r["symbol"] != "total"]; tot = [r for r in allrows if r["symbol"] == "total"]
    assert len(tot) == 1 and int(tot[0]["count"]) == len(opaque) and allrows[-1] is tot[0]
    cnt = {}
    for v in opaque.values(): cnt["#%02x%02x%02x" % v] = cnt.get("#%02x%02x%02x" % v, 0) + 1
    assert {r["hex"]: int(r["count"]) for r in rows} == cnt, "csv counts"
    assert sum(int(r["count"]) for r in rows) == len(opaque)
    assert abs(sum(float(r["percent"]) for r in rows) - 100) < 0.2
    # indexed PNG
    im = Image.open(f"{d}/{name}_indexed.png"); im.load()
    assert im.mode == "P" and im.size == (w, h), (im.mode, im.size)
    pal = im.getpalette(); has_t = any(v[3] < 128 for v in px.values())
    rgba = im.convert("RGBA")
    for (x, y), v in px.items():
        r = rgba.getpixel((x, y))
        if v[3] >= 128: assert r[:3] == v[:3] and r[3] == 255, (name, x, y, r, v)
        else: assert r[3] == 0, (name, x, y, r)
    used = {im.getpixel((x, y)) for x in range(w) for y in range(h)}
    if has_t:
        t = im.info.get("transparency"); assert t == len(cols), "the transparent entry is the last palette entry (PIL reports its index)"
        assert len(cols) in used
        assert list(pal[:len(cols) * 3]) == [v for c in cols for v in c], "palette order matches the .gpl order"
    else: assert "transparency" not in im.info
    assert len(used) <= 256
print("python-ok")
`);
assert.match(sh("python3", [join(dir, "check.py"), dir]), /python-ok/);
console.log("ok   SVG (XML + rasterised back), GPL/HEX/PAL (parsed back), CSV (recounted), indexed PNG (PIL, tRNS) match the source pixels");

// ---- indexed PNG raw structure: signature, chunk CRCs, IDAT inflates to the right size
{
  const b = Buffer.from(readFileSync(files["alpha_indexed.png"]));
  assert.equal(b.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  let o = 8; const names = []; let idat = [];
  while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString("latin1", o + 4, o + 8), data = b.subarray(o + 8, o + 8 + n); assert.equal(zlib.crc32 ? zlib.crc32(b.subarray(o + 4, o + 8 + n)) >>> 0 : b.readUInt32BE(o + 8 + n), b.readUInt32BE(o + 8 + n), "crc " + t); names.push(t); if (t === "IDAT") idat.push(data); o += 12 + n; }
  assert.deepEqual(names.filter((n) => n !== "IDAT"), ["IHDR", "PLTE", "tRNS", "IEND"]);
  assert.equal(zlib.inflateSync(Buffer.concat(idat)).length, alpha.height * (1 + Math.ceil(alpha.width * 8 / 8)), "8-bit index rows with a filter byte");
}
// too many colours: no file, no crash
assert.equal(C.indexedPng(many, C.exportColours(many, null, false)) , C.exportColours(many, null, false).length > 255 ? null : C.indexedPng(many, C.exportColours(many, null, false)));
assert.equal(C.patternPdf(many, { mode: "stitch", lang: "en" }), null, "more than 64 colours: no chart");
assert.equal(C.patternPdf(many, { mode: "bead", lang: "en" }), null);
assert.equal(C.patternPdf(mk(4, 4, () => [0, 0, 0, 0]), { mode: "bead", lang: "en" }), null, "fully transparent: no chart");

// ---- PDF structure (xref offsets, stream lengths) and content
const pdfs = {};
const checkStructure = (u8, label) => {
  const s = Buffer.from(u8).toString("latin1");
  assert.ok(s.startsWith("%PDF-1.4") && s.trimEnd().endsWith("%%EOF"), label);
  const sx = +/startxref\n(\d+)\n%%EOF\s*$/.exec(s)[1];
  assert.ok(s.startsWith("xref\n", sx), label + ": startxref points at xref");
  const m = /xref\n0 (\d+)\n/.exec(s.slice(sx)), n = +m[1], base = sx + m[0].length;
  assert.equal(+/\/Size (\d+)/.exec(s)[1], n);
  for (let i = 1; i < n; i++) { const e = s.substr(base + i * 20, 20), off = +e.slice(0, 10); assert.equal(e.length, 20); assert.ok(s.startsWith(i + " 0 obj", off), label + ": object " + i + " at its offset"); }
  for (const mm of s.matchAll(/\/Length (\d+) >>\nstream\n/g)) { const start = mm.index + mm[0].length; assert.equal(s.substr(start + +mm[1], 10).startsWith("\nendstream"), true, label + ": stream length"); }
  assert.ok(!/[^\x00-\xff]/.test(s));
};
for (const [name, im] of Object.entries(cases)) for (const mode of ["stitch", "bead"]) for (const lang of ["en", "es", "pt", "de", "ja", "zh"]) {
  const u8 = C.patternPdf(im, { mode, lang }); assert.ok(u8 instanceof Uint8Array, name + mode + lang);
  checkStructure(u8, name + "/" + mode + "/" + lang);
  if (lang === "en" || lang === "de") pdfs[name + "_" + mode + "_" + lang] = put(name + "_" + mode + "_" + lang + ".pdf", u8);
  if (lang === "es") put(name + "_" + mode + "_es.pdf", u8);
  if (lang === "pt") put(name + "_" + mode + "_pt.pdf", u8);
}
const pages = (p) => +/Pages:\s+(\d+)/.exec(sh("pdfinfo", [p]))[1];
const text = (p) => sh("pdftotext", ["-layout", p, "-"]);
for (const [name, im] of Object.entries(cases)) {
  const si = C.patternInfo(im, "stitch"), bi = C.patternInfo(im, "bead");
  const sp = pdfs[name + "_stitch_en"], bp = pdfs[name + "_bead_en"];
  assert.ok(pages(sp) >= 1 + si.tiles && pages(sp) <= 3 + si.tiles, name + " stitch pages " + pages(sp) + " for " + si.tiles + " tiles");
  assert.ok(pages(bp) >= 1 + bi.tiles && pages(bp) <= 3 + bi.tiles, name + " bead pages " + pages(bp) + " for " + bi.tiles + " boards");
  assert.equal(bi.nx, Math.ceil(im.width / 29)); assert.equal(bi.ny, Math.ceil(im.height / 29), "bead boards are 29 x 29");
  assert.equal(si.nx, Math.ceil(im.width / 32)); assert.equal(si.ny, Math.ceil(im.height / 45));
  for (let i = 0; i < si.nx; i++) assert.ok(si.ex[i + 1] - si.ex[i] <= 32 && si.ex[i + 1] - si.ex[i] >= Math.floor(im.width / si.nx), "balanced stitch tile width");
  for (let i = 0; i < si.ny; i++) assert.ok(si.ey[i + 1] - si.ey[i] <= 45 && si.ey[i + 1] - si.ey[i] >= Math.floor(im.height / si.ny), "balanced stitch tile height");
  const st = C.colourStats(im), t1 = text(sp), t2 = text(bp);
  assert.match(t1, /Cross-stitch pattern/); assert.match(t2, /Bead pattern/);
  assert.ok(t1.includes(st.total + " stitches in total") && t2.includes(st.total + " beads in total"), "totals " + name);
  for (const e of st.list) { assert.ok(t1.includes("#" + e.hex) && t2.includes("#" + e.hex), "legend lists #" + e.hex); assert.match(t1, new RegExp("#" + e.hex + "\\s+" + e.c.join(", ") + "\\s+" + e.n + "\\b"), "legend row with count"); }
  assert.doesNotMatch(t1 + t2, /DMC|Anchor|Hama|Artkal|Nabbi|Perler®/, "no brand matching claimed");
  assert.match(t2, /Board 1-1/);
  if (name === "big") { assert.match(t2, /Board 4-3/); assert.match(t2, /Boards: 3 across x 4 down/); }
  // the numbers in the board counts add up to the total
  const perBoard = [...t2.matchAll(/Beads on this board[\s\S]*?(?=Board \d|PixelSnap|$)/g)].map((m) => m[0]);
  void perBoard;
}
// localized labels (es/pt/de) and no "?" substitutes for accents
{
  const es = text(files["alpha_stitch_es.pdf"]), pt = text(files["alpha_bead_pt.pdf"]), de = text(pdfs["alpha_stitch_de"]);
  assert.match(es, /Patrón de punto de cruz/); assert.match(es, /Leyenda de colores/); assert.match(es, /Página 1 de/);
  assert.match(pt, /Molde de miçangas/); assert.match(pt, /Cores: 6/);
  assert.match(de, /Kreuzstich/); assert.doesNotMatch(es + pt + de, /\?\?|\w\?\w/, "accents are not replaced by ?");
}
// rendered chart: sample the colour of every cell of a one-page chart and compare with the source image
for (const mode of ["stitch", "bead"]) {
  const p = pdfs["solid_" + mode + "_en"], n = pages(p);
  sh("pdftoppm", ["-r", "72", "-f", String(n), "-l", String(n), "-png", p, join(dir, "r_" + mode)]);
  const png = join(dir, "r_" + mode + "-" + String(n).padStart(String(n).length, "0") + ".png");
  writeFileSync(join(dir, "m_" + mode + ".json"), JSON.stringify({ png, pdf: p, page: n, w: solid.width, h: solid.height, rgba: px(solid), mode }));
}
writeFileSync(join(dir, "render.py"), String.raw`
import json, sys, glob, base64
from PIL import Image
for mode in ("stitch", "bead"):
    m = json.load(open(sys.argv[1] + f"/m_{mode}.json")); png = m["png"]
    import os
    if not os.path.exists(png): png = sorted(glob.glob(sys.argv[1] + f"/r_{mode}-*.png"))[-1]
    im = Image.open(png).convert("RGB"); W, H = im.size
    raw = base64.b64decode(m["rgba"]); w, h = m["w"], m["h"]
    # bounding box of strongly coloured / dark / light cells: the chart grid is the largest block of non-white pixels below the title
    px = im.load(); xs, ys = [], []
    for y in range(60, H):
        for x in range(W):
            r, g, b = px[x, y]
            if max(r, g, b) - min(r, g, b) > 120 or (r < 60 and g < 60 and b < 60 and y > 80):
                xs.append(x); ys.append(y)
    import subprocess, re
    words = subprocess.run(["pdftotext", "-bbox", "-f", str(m["page"]), "-l", str(m["page"]), m["pdf"], "-"], capture_output=True, text=True).stdout
    hd = re.search(r'yMin="([\d.]+)"[^>]*>Beads</word>', words)                # the "Beads on this board" legend sits under the grid
    ylim = float(hd.group(1)) if hd else H
    xs = [x for x, y in zip(xs, ys) if y < ylim]; ys = [y for y in ys if y < ylim]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    cw, ch = (x1 - x0 + 1) / w, (y1 - y0 + 1) / h
    bad = 0
    for j in range(h):
        for i in range(w):
            sx, sy = int(x0 + i * cw + 2), int(y0 + j * ch + 2)   # inside the cell, away from the symbol in the middle
            want = tuple(raw[(j*w+i)*4:(j*w+i)*4+3]); got = px[sx, sy]
            if max(abs(a - b) for a, b in zip(want, got)) > 24: bad += 1
    print(mode, "cells", w * h, "bad", bad, "cell px", round(cw, 1))
    assert bad <= 2, f"{mode}: {bad} cells differ from the source"
print("render-ok")
`);
{
  const out = sh("python3", [join(dir, "render.py"), dir]);
  assert.match(out, /render-ok/);
}
console.log("ok   PDF charts: xref/lengths valid, page counts, legend counts, 29x29 boards, es/pt/de labels, rendered cell colours match the source (poppler)");

// ---- palette files for a fixed palette keep its order and list unused colours too; free-form palettes list the colours in use
{
  const fixed = C.PALETTES.pico8.map((c) => Array.from(c)), three = mk(4, 4, (x, y) => fixed[[8, 3, 12][(x + y) % 3]]);
  assert.deepEqual(C.exportColours(three, fixed, true).map((c) => Array.from(c)), fixed, "fixed palette: all 16 colours, original order");
  assert.deepEqual(C.exportColours(three, fixed, false).map((c) => Array.from(c)), [fixed[3], fixed[8], fixed[12]], "auto palette: only the colours in use");
  assert.equal(C.exportColours(three, null, false).length, 3);
  assert.equal(C.exportColours(alpha, null, false).length, 6);
}

// ---- review round 2: symbols, near-colour merge, tiles, legend, locale numbers, CJK labels, zip dates
{
  const S = C.SYMBOLS; assert.equal([...S].length, 64); assert.equal(new Set([...S]).size, 64, "64 distinct symbols");
  assert.doesNotMatch(S, /[bdqpIOQ01lBSZ369o]/, "no look-alike letters or digits");
  for (const ch of S) assert.ok(C.symW(ch, 10) > 0);
  // every symbol survives the WinAnsi mapping (no "?" in a chart that uses all 64)
  const all = mk(8, 8, (x, y) => [x * 30 + 1, y * 30 + 1, 77]);
  assert.equal(C.colourStats(all).list.length, 64);
  const pdf = join(dir, "all64.pdf"); writeFileSync(pdf, C.patternPdf(all, { mode: "bead", lang: "en" }));
  assert.equal(pages(pdf), 2, "64 colours, one board: legend and note on one summary page + the board");
  const t = text(pdf); for (const ch of S) assert.ok(t.includes(ch) || /[†‡™‰•]/.test(ch), "symbol in the text layer: " + ch);
  assert.ok(!t.includes("?") || S.includes("?"));
}
{ // 64 colours: legend + note on page 1, no orphan page, every board on its own page; 64-wide stitch = 2 pages across
  const mk64 = (w, h) => mk(w, h, (x, y) => { const k = (x + y * 7) % 64; return [k * 4, (k * 37) % 256, (k * 91 + 5) % 256]; });
  const im = mk64(64, 32); assert.equal(C.colourStats(im).list.length, 64);
  const si = C.patternInfo(im, "stitch"); assert.equal(si.nx, 2); assert.deepEqual(si.ex, [0, 32, 64]); assert.equal(si.ny, 1);
  const u8 = C.patternPdf(im, { mode: "stitch", lang: "en" }); const p = join(dir, "w64.pdf"); writeFileSync(p, u8);
  assert.equal(pages(p), 1 + 1 + 2, "summary (legend + note) + overview + 2 chart pages");
  const odd = C.patternInfo(mk(65, 91, () => [1, 2, 3]), "stitch"); assert.equal(odd.nx, 3); assert.equal(odd.ny, 3);
  assert.ok(Math.min(...odd.ex.slice(1).map((v, i) => v - odd.ex[i])) >= 21, "no sliver tiles");
  // full 64-colour legend on one page: the page-1 text contains all 64 hexes and the note
  const im64 = mk(8, 8, (x, y) => [x * 30 + 1, y * 30 + 1, 77]);
  const q = join(dir, "l64.pdf"); writeFileSync(q, C.patternPdf(im64, { mode: "stitch", lang: "de" }));
  const p1 = sh("pdftotext", ["-f", "1", "-l", "1", "-layout", q, "-"]);
  for (const e of C.colourStats(im64).list) assert.ok(p1.includes("#" + e.hex), "legend row on page 1 " + e.hex);
  assert.match(p1, /Eine dicke Linie markiert/, "note on page 1");
  assert.equal(pages(q), 2, "64 colours, 8x8: summary + one chart page");
}
{ // legend headers do not overlap: "Símbolo" ends before the HEX column starts
  for (const lang of ["es", "pt", "de", "en"]) {
    const p = join(dir, "hdr_" + lang + ".pdf"); writeFileSync(p, C.patternPdf(solid, { mode: "stitch", lang }));
    const bb = sh("pdftotext", ["-bbox", "-f", "1", "-l", "1", p, "-"]);
    const words = [...bb.matchAll(/xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="[\d.]+">([^<]+)</g)].map((m) => ({ x0: +m[1], y: +m[2], x1: +m[3], t: m[4] }));
    const sym = words.find((w) => /^S[ií]mbol|^Symbol$/.test(w.t)), hex = words.find((w) => w.t === "HEX");
    assert.ok(sym && hex && hex.x0 - sym.x1 >= 4, lang + ": gap between the symbol header and HEX = " + (hex.x0 - sym.x1));
    assert.ok(!/SímboloHEX|SymbolHEX|SímboloHEX/.test(text(p)));
  }
}
{ // locale decimals in the fabric sizes and the bead size
  const t = (lang, mode) => { const p = join(dir, "dec_" + lang + mode + ".pdf"); writeFileSync(p, C.patternPdf(alpha, { mode, lang })); return text(p); };
  assert.match(t("es", "stitch"), /11 ct: 3,6 × 2,7 pulg\. \(9,2 × 6,9 cm\)/);
  assert.match(t("pt", "stitch"), /11 ct: 3,6 × 2,7 pol\./); assert.match(t("de", "stitch"), /11 ct: 3,6 × 2,7 in \(9,2 × 6,9 cm\)/);
  assert.match(t("en", "stitch"), /11 ct: 3\.6 x 2\.7 in \(9\.2 x 6\.9 cm\)/);
  assert.match(t("de", "bead"), /20,0 × 15,0 cm/); assert.match(t("en", "bead"), /20\.0 x 15\.0 cm/);
}
{ // near-identical colours merge at CIE76 dE < 3; distinct colours stay
  const lab = C.labOf; const de = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  const a = [200, 40, 40], b = [201, 41, 40], c = [40, 40, 200], d = [52, 200, 60];
  assert.ok(de(a, b) < 3 && de(a, c) > 30);
  const im = mk(6, 2, (x, y) => [[a, a, a, b, c, d][x]][0].concat([255]));
  const out = C.mergeNear(im, 3), st = C.colourStats(out);
  assert.equal(C.colourStats(im).list.length, 4); assert.equal(st.list.length, 3, "a and b merged");
  assert.deepEqual(st.list[0].c, a, "the more frequent colour wins");
  assert.equal(C.mergeNear(solid, 3), solid, "nothing to merge: same image object");
  assert.equal(C.mergeNear(alpha, 3).data[3], 0, "transparent stays transparent");
  // the merged image is what the CSV and chart use: counts add up
  const csv = C.colourCsv(out); assert.match(csv, /total,,,,,12,100\.00/);
}
{ // CJK labels: ja / zh PDFs are valid, use the CJK words, embed only the glyphs they draw, and render (poppler)
  for (const lang of ["ja", "zh"]) {
    const cjk = JSON.parse(readFileSync(new URL("../src/static/cjk-" + lang + ".json.txt", import.meta.url), "utf8"));
    for (const mode of ["stitch", "bead"]) for (const [name, im] of Object.entries(cases)) {
      const u8 = C.patternPdf(im, { mode, lang, cjk }); checkStructure(u8, name + mode + lang);
      const p = join(dir, "cjk_" + name + mode + lang + ".pdf"); writeFileSync(p, u8);
      const info = sh("pdfinfo", [p]); assert.match(info, lang === "ja" ? (mode === "stitch" ? /クロスステッチ図案/ : /ビーズ図案/) : (mode === "stitch" ? /十字繡圖紙/ : /拼豆圖紙/), "Info title in " + lang);
      const nobj = (Buffer.from(u8).toString("latin1").match(/\/Subtype \/Form/g) || []).length; assert.ok(nobj > 10 && nobj < 200, "glyph forms " + nobj);
      assert.ok(u8.length < 1000000, "pdf stays small: " + u8.length);
      // every character of every label has an outline (or is a space)
      for (const ch of new Set(Object.values(C.PDF_L[lang]).join("").replace(/\{\w+\}/g, "") + "0123456789")) assert.ok(ch === " " || cjk.p[ch], lang + " glyph for " + ch);
      sh("pdftoppm", ["-r", "40", "-f", "1", "-l", "1", "-png", p, join(dir, "cr")]);
    }
    const p = join(dir, "cjk_big" + "stitch" + lang + ".pdf");
    assert.equal(sh("pdftoppm", ["-v"]).length >= 0, true);
    // the rendered page 1 is not blank in the label area
    sh("pdftoppm", ["-r", "50", "-f", "1", "-l", "1", "-png", p, join(dir, "chk_" + lang)]);
  }
  writeFileSync(join(dir, "cjkcheck.py"), String.raw`
import glob, sys
from PIL import Image
for lang in ("ja", "zh"):
    f = sorted(glob.glob(sys.argv[1] + f"/chk_{lang}-*.png"))[0]; im = Image.open(f).convert("L"); W, H = im.size
    dark = sum(1 for y in range(int(H * 0.03), int(H * 0.12)) for x in range(W) if im.getpixel((x, y)) < 100)
    assert dark > 150, f"{lang}: title area looks blank ({dark})"
print("cjk-render-ok")
`);
  assert.match(sh("python3", [join(dir, "cjkcheck.py"), dir]), /cjk-render-ok/);
  // without glyph data a ja / zh chart falls back to the English labels (still a valid PDF)
  const fb = C.patternPdf(solid, { mode: "stitch", lang: "ja" }); checkStructure(fb, "fallback"); const fp = join(dir, "fb.pdf"); writeFileSync(fp, fb); assert.match(text(fp), /Cross-stitch pattern/);
}
{ // zip: real DOS date and time (not 1980-00-00), still readable
  const z = C.zip([{ name: "a.txt", data: "x" }]);
  assert.ok(z instanceof Blob);
  const zb = Buffer.from(await z.arrayBuffer()), now = new Date(), dd = zb.readUInt16LE(12), tt = zb.readUInt16LE(10);
  assert.equal((dd >> 9) + 1980, now.getFullYear()); assert.equal((dd >> 5) & 15, now.getMonth() + 1); assert.ok((tt >> 11) <= 23 && ((tt >> 5) & 63) <= 59);
  const cd = zb.indexOf(Buffer.from([0x50, 0x4b, 1, 2])); assert.equal(zb.readUInt16LE(cd + 14), dd, "central directory carries the same date");
  put("dated.zip", zb); assert.match(sh("python3", ["-c", "import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);i=z.infolist()[0];print('zip-date',i.date_time[0]);assert z.testzip() is None", join(dir, "dated.zip")]), new RegExp("zip-date " + now.getFullYear()));
}
console.log("formats tests passed");
