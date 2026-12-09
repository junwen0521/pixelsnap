// Extracts the image core from src/static/app.js.txt is not automatic; this file embeds a copy for testing.
class ImageData{constructor(w,h){this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4);}}
const document={createElement(){throw 0}};
  // ---------------- palettes ----------------
  function hexList(s) { return (s.match(/#?[0-9a-fA-F]{6}\b/g) || []).map(function (h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }); }
  var PALETTES = {
    pico8: hexList("000000 1D2B53 7E2553 008751 AB5236 5F574F C2C3C7 FFF1E8 FF004D FFA300 FFEC27 00E436 29ADFF 83769C FF77A8 FFCCAA"),
    gameboy: hexList("0f380f 306230 8bac0f 9bbc0f"),
    cga: hexList("000000 0000AA 00AA00 00AAAA AA0000 AA00AA AA5500 AAAAAA 555555 5555FF 55FF55 55FFFF FF5555 FF55FF FFFF55 FFFFFF"),
    endesga32: hexList("be4a2f d77643 ead4aa e4a672 b86f50 733e39 3e2731 a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 ffffff c0cbdc 8b9bb4 5a6988 3a4466 262b44 181425 ff0044 68386c b55088 f6757a e8b796 c28569"),
    nes: hexList("7C7C7C 0000FC 0000BC 4428BC 940084 A80020 A81000 881400 503000 007800 006800 005800 004058 000000 BCBCBC 0078F8 0058F8 6844FC D800CC E40058 F83800 E45C10 AC7C00 00B800 00A800 00A844 008888 F8F8F8 3CBCFC 6888FC 9878F8 F878F8 F85898 F87858 FCA044 F8B800 B8F818 58D854 58F898 00E8D8 787878 FCFCFC A4E4FC B8B8F8 D8B8F8 F8B8F8 F8A4C0 F0D0B0 FCE0A8 F8D878 D8F878 B8F8B8 B8F8D8 00FCFC F8D8F8")
  };

  function dist(a, r, g, b) { var rm = (a[0] + r) / 2, dr = a[0] - r, dg = a[1] - g, db = a[2] - b; return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db; }
  function nearest(pal, r, g, b) { var bi = 0, bd = Infinity; for (var i = 0; i < pal.length; i++) { var d = dist(pal[i], r, g, b); if (d < bd) { bd = d; bi = i; } } return pal[bi]; }

  function kmeans(datas, k) {
    var pts = [];
    datas.forEach(function (d) { for (var i = 0; i < d.data.length; i += 4) if (d.data[i + 3] >= 128) pts.push([d.data[i], d.data[i + 1], d.data[i + 2]]); });
    if (!pts.length) return [[0, 0, 0]];
    if (pts.length > 20000) { var s = []; var step = pts.length / 20000; for (var q = 0; q < 20000; q++) s.push(pts[Math.floor(q * step)]); pts = s; }
    // k-means++ init
    var cents = [pts[Math.floor(pts.length / 2)].slice()];
    var dmin = pts.map(function (p) { return dist(cents[0], p[0], p[1], p[2]); });
    while (cents.length < k) {
      var sum = 0; for (var i = 0; i < dmin.length; i++) sum += dmin[i];
      if (sum === 0) break;
      var t = Math.random() * sum, j = 0; for (; j < dmin.length - 1; j++) { t -= dmin[j]; if (t <= 0) break; }
      cents.push(pts[j].slice());
      for (var m = 0; m < pts.length; m++) { var dd = dist(cents[cents.length - 1], pts[m][0], pts[m][1], pts[m][2]); if (dd < dmin[m]) dmin[m] = dd; }
    }
    for (var it = 0; it < 12; it++) {
      var acc = cents.map(function () { return [0, 0, 0, 0]; });
      for (var n = 0; n < pts.length; n++) {
        var p = pts[n], bi = 0, bd = Infinity;
        for (var c = 0; c < cents.length; c++) { var d2 = dist(cents[c], p[0], p[1], p[2]); if (d2 < bd) { bd = d2; bi = c; } }
        acc[bi][0] += p[0]; acc[bi][1] += p[1]; acc[bi][2] += p[2]; acc[bi][3]++;
      }
      cents = acc.map(function (a, c) { return a[3] ? [Math.round(a[0] / a[3]), Math.round(a[1] / a[3]), Math.round(a[2] / a[3])] : cents[c]; });
    }
    return cents;
  }

  // ---------------- grid detection for AI "fake pixel art" ----------------
  function detectAxis(img, W, H, vertical) {
    var n = vertical ? H : W, other = vertical ? W : H, d = img.data;
    var diff = new Float64Array(n), stepO = Math.max(1, Math.floor(other / 256));
    for (var i = 1; i < n; i++) {
      var s = 0;
      for (var o = 0; o < other; o += stepO) {
        var a = vertical ? ((i * W + o) * 4) : ((o * W + i) * 4);
        var b = vertical ? (((i - 1) * W + o) * 4) : ((o * W + i - 1) * 4);
        s += Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2]) + Math.abs(d[a + 3] - d[b + 3]);
      }
      diff[i] = s;
    }
    var mean = 0; for (i = 1; i < n; i++) mean += diff[i]; mean /= (n - 1);
    if (mean === 0) return null;
    var results = [], global = 0;
    for (var p = 2; p <= Math.min(64, n / 4); p = Math.round((p + 0.05) * 100) / 100) {
      var best = 0, bo = 0;
      for (var off = 0; off < p; off += 0.5) {
        var tot = 0, cnt = 0;
        for (var x = off; x < n; x += p) { var xi = Math.round(x); if (xi > 0 && xi < n) { tot += diff[xi]; cnt++; } }
        var sc = cnt ? tot / cnt / mean : 0;
        if (sc > best) { best = sc; bo = off; }
      }
      results.push({ p: p, o: bo, s: best }); if (best > global) global = best;
    }
    if (global < 1.8) return null;
    for (var r = 0; r < results.length; r++) if (results[r].s >= global * 0.7) return results[r];
    return null;
  }
  function gridResample(img, W, H, gx, gy) {
    var cw = Math.floor((W - gx.o) / gx.p), ch = Math.floor((H - gy.o) / gy.p);
    var out = new ImageData(Math.max(1, cw), Math.max(1, ch)), d = img.data;
    for (var cy = 0; cy < ch; cy++) for (var cx = 0; cx < cw; cx++) {
      var x0 = gx.o + cx * gx.p, y0 = gy.o + cy * gy.p;
      var xa = Math.round(x0 + gx.p * 0.2), xb = Math.max(xa + 1, Math.round(x0 + gx.p * 0.8));
      var ya = Math.round(y0 + gy.p * 0.2), yb = Math.max(ya + 1, Math.round(y0 + gy.p * 0.8));
      var buckets = {}, bestK = null, bestN = 0;
      for (var y = ya; y < yb && y < H; y++) for (var x = xa; x < xb && x < W; x++) {
        var i = (y * W + x) * 4, k = (d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4) + "," + (d[i + 3] >> 6);
        var bk = buckets[k] || (buckets[k] = [0, 0, 0, 0, 0]);
        bk[0] += d[i]; bk[1] += d[i + 1]; bk[2] += d[i + 2]; bk[3] += d[i + 3]; bk[4]++;
        if (bk[4] > bestN) { bestN = bk[4]; bestK = k; }
      }
      var o = (cy * cw + cx) * 4, B = buckets[bestK];
      if (B) { out.data[o] = B[0] / B[4]; out.data[o + 1] = B[1] / B[4]; out.data[o + 2] = B[2] / B[4]; out.data[o + 3] = B[3] / B[4] >= 128 ? 255 : 0; }
    }
    return out;
  }

  // ---------------- pipeline ----------------
  function toImageData(bmp, maxSide) {
    var s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
    var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, c.width, c.height);
    return x.getImageData(0, 0, c.width, c.height);
  }
  function boxDown(img, tw) {
    var W = img.width, H = img.height, th = Math.max(1, Math.round(H * tw / W)), out = new ImageData(tw, th), d = img.data;
    for (var ty = 0; ty < th; ty++) for (var tx = 0; tx < tw; tx++) {
      var x0 = Math.floor(tx * W / tw), x1 = Math.max(x0 + 1, Math.floor((tx + 1) * W / tw));
      var y0 = Math.floor(ty * H / th), y1 = Math.max(y0 + 1, Math.floor((ty + 1) * H / th));
      var r = 0, g = 0, b = 0, a = 0, n = 0;
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) { var i = (y * W + x) * 4, al = d[i + 3]; r += d[i] * al; g += d[i + 1] * al; b += d[i + 2] * al; a += al; n++; }
      var o = (ty * tw + tx) * 4;
      if (a > 0) { out.data[o] = r / a; out.data[o + 1] = g / a; out.data[o + 2] = b / a; }
      out.data[o + 3] = a / n >= 128 ? 255 : 0;
    }
    return out;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function quantize(img, pal, dither) {
    var w = img.width, h = img.height, d = img.data;
    if (!pal) return img;
    var spread = 48;
    var buf = dither === "floyd" ? new Float32Array(d.length) : null;
    if (buf) for (var q = 0; q < d.length; q++) buf[q] = d[q];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4; if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
      var r = buf ? buf[i] : d[i], g = buf ? buf[i + 1] : d[i + 1], b = buf ? buf[i + 2] : d[i + 2];
      if (dither === "bayer") { var t = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * spread; r += t; g += t; b += t; }
      var c = nearest(pal, r, g, b);
      if (buf) {
        var er = r - c[0], eg = g - c[1], eb = b - c[2];
        var push = function (xx, yy, f) { if (xx < 0 || xx >= w || yy >= h) return; var j = (yy * w + xx) * 4; if (d[j + 3] < 128) return; buf[j] += er * f; buf[j + 1] += eg * f; buf[j + 2] += eb * f; };
        push(x + 1, y, 7 / 16); push(x - 1, y + 1, 3 / 16); push(x, y + 1, 5 / 16); push(x + 1, y + 1, 1 / 16);
      }
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    return img;
  }
  function outline(img, pal) {
    var w = img.width, h = img.height, d = img.data, col = [0, 0, 0];
    if (pal && pal.length) { var lo = Infinity; pal.forEach(function (p) { var l = p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11; if (l < lo) { lo = l; col = p; } }); }
    var src = new Uint8ClampedArray(d);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4; if (src[i + 3]) continue;
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (o) { var xx = x + o[0], yy = y + o[1]; return xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3]; });
      if (nb) { d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    }
    return img;
  }


// build fake AI pixel art: 20x15 true pixels, cell 10.6px, offset 3, with noise + blurred edges
const P=+process.argv[2],O=+process.argv[3],tw=+process.argv[4],th=Math.round(tw*0.75),W=Math.ceil(O+tw*P)+5,H=Math.ceil(O+th*P)+5;
const pal=PALETTES.pico8; const truth=[];for(let i=0;i<tw*th;i++)truth.push(pal[(i*7+Math.floor(i/tw)*3)%16]);
const img=new ImageData(W,H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const cx=Math.min(tw-1,Math.max(0,Math.floor((x-O)/P))),cy=Math.min(th-1,Math.max(0,Math.floor((y-O)/P)));const c=truth[cy*tw+cx];const i=(y*W+x)*4;for(let k=0;k<3;k++)img.data[i+k]=c[k]+(Math.random()*16-8);img.data[i+3]=255;}
const gx=detectAxis(img,W,H,false),gy=detectAxis(img,W,H,true);
console.log("gx",gx,"gy",gy);
const out=gridResample(img,W,H,gx,gy); quantize(out,pal,"none");
let ok=0,tot=0;for(let cy=0;cy<Math.min(th,out.height);cy++)for(let cx=0;cx<Math.min(tw,out.width);cx++){tot++;const i=(cy*out.width+cx)*4,c=truth[cy*tw+cx];if(out.data[i]==c[0]&&out.data[i+1]==c[1]&&out.data[i+2]==c[2])ok++;}
console.log("out",out.width,out.height,"match",ok,"/",tot);
const dn=boxDown(img,32); quantize(dn,kmeans([dn],8),"floyd"); console.log("boxDown",dn.width,dn.height);
