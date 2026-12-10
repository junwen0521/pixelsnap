#!/usr/bin/env python3
"""Builds src/static/cjk-ja.json.txt and cjk-zh.json.txt: glyph outlines (PDF path operators, 1000 units/em) for exactly the characters
the ja / zh PDF labels use, taken from Noto Sans CJK (SIL OFL 1.1). Run: python3 tools/build-cjk.py
Needs fontTools and /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc (JP and TC faces)."""
import json, subprocess, sys, os
from fontTools.ttLib import TTCollection
from fontTools.pens.basePen import BasePen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
labels = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "tools", "dump-labels.mjs")]))
coll = TTCollection("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc")
faces = {}
for f in coll.fonts:
    nm = f["name"].getDebugName(1) or ""
    if nm.endswith("JP"): faces["ja"] = f
    if nm.endswith("TC"): faces["zh"] = f

class PdfPen(BasePen):
    def __init__(self, gs):
        super().__init__(gs); self.o = []
    def _moveTo(self, p): self.o.append("%d %d m" % p)
    def _lineTo(self, p): self.o.append("%d %d l" % p)
    def _curveToOne(self, a, b, c): self.o.append("%d %d %d %d %d %d c" % (a + b + c))
    def _closePath(self): self.o.append("h")
    def _endPath(self): pass

for lang, font in faces.items():
    cmap = font.getBestCmap(); gs = font.getGlyphSet(); hmtx = font["hmtx"]
    upm = font["head"].unitsPerEm; assert upm == 1000
    chars = sorted(set(labels[lang]) | set(chr(c) for c in range(32, 127)))
    out = {"a": {}, "p": {}}
    for ch in chars:
        name = cmap.get(ord(ch))
        if name is None:
            if ch == " ": out["a"][ch] = 224; continue
            print("MISSING", lang, repr(ch)); sys.exit(1)
        out["a"][ch] = hmtx[name][0]
        pen = PdfPen(gs); gs[name].draw(pen)
        if pen.o: out["p"][ch] = " ".join(pen.o)
    path = os.path.join(ROOT, "src", "static", "cjk-%s.json.txt" % lang)
    json.dump(out, open(path, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(lang, len(chars), "glyphs", os.path.getsize(path), "bytes")
