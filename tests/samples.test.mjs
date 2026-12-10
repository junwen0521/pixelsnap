// Sample chart PDFs and previews: served, valid, up to date with the app code, and linked from pricing and both craft guides in every language.
// node tests/samples.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import worker from "./load-worker.mjs";
import { loadCore } from "./harness.mjs";
import { flower } from "../tools/make-samples.mjs";
import { SAMPLE_PDFS } from "../src/samples.js";
import { LOCALES, localPath } from "../src/i18n.js";
import { gunzipSync } from "node:zlib";

const C = loadCore(), dir = mkdtempSync(join(tmpdir(), "pssamp-")), env = {};
const sh = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: "utf8" }); assert.equal(r.status, 0, cmd + " " + args.join(" ") + r.stderr); return r.stdout; };
const fetchRaw = async (path) => worker.fetch(new Request("https://pixelsnap.test" + path, { headers: { "cf-connecting-ip": "1.1.1.1" } }), env);
const CODES = ["en", "zh", "ja", "es", "pt", "de"];
const WORDS = { en: [/Cross-stitch pattern/, /Bead pattern/], es: [/Patrón de punto de cruz/, /Patrón de cuentas/], pt: [/Gráfico de ponto cruz/, /Molde de miçangas/], de: [/Kreuzstich-Muster/, /Bügelperlen-Vorlage/] };
const TITLES = { zh: [/十字繡圖紙/, /拼豆圖紙/], ja: [/クロスステッチ図案/, /ビーズ図案/] };

// the stored PDFs are exactly what the current app code produces from the flower picture (regenerate with: node tools/make-samples.mjs)
const im = flower(), cjk = (l) => JSON.parse(readFileSync(new URL("../src/static/cjk-" + l + ".json.txt", import.meta.url), "utf8"));
for (const lang of CODES) for (const mode of ["stitch", "bead"]) {
  const fresh = Buffer.from(C.patternPdf(im, { mode, lang, cjk: lang === "ja" || lang === "zh" ? cjk(lang) : null })).toString("base64");
  assert.equal(gunzipSync(Buffer.from(SAMPLE_PDFS[mode + "-" + lang], "base64")).toString("base64"), fresh, "sample " + mode + "-" + lang + " is stale: run node tools/make-samples.mjs");
}
// served, valid, in the right language
for (const lang of CODES) for (const [mode, file] of [["stitch", "cross-stitch"], ["bead", "bead"]]) {
  const r = await fetchRaw("/samples/" + file + "-chart-sample-" + lang + ".pdf");
  assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "application/pdf"); assert.match(r.headers.get("x-robots-tag") || "", /noindex/);
  const p = join(dir, mode + lang + ".pdf"); writeFileSync(p, Buffer.from(await r.arrayBuffer()));
  const info = sh("pdfinfo", [p]); assert.match(info, /Pages:\s+2/); assert.match(info, /A4/);
  const words = (WORDS[lang] || TITLES[lang])[mode === "stitch" ? 0 : 1];
  assert.match(WORDS[lang] ? sh("pdftotext", [p, "-"]) : info, words, lang + " " + mode + " sample language");
  sh("pdftoppm", ["-r", "30", "-png", p, join(dir, "x" + mode + lang)]);
}
assert.equal((await fetchRaw("/samples/cross-stitch-chart-sample-xx.pdf")).status, 404);
for (const k of ["stitch", "bead"]) { const r = await fetchRaw("/static/sample-" + k + ".png"); assert.equal(r.headers.get("content-type"), "image/png"); }
// the real preview files: valid PNGs, language neutral size
for (const k of ["stitch", "bead"]) {
  const p = join(dir, k + ".png"); writeFileSync(p, Buffer.from(readFileSync(new URL("../src/static/sample-" + k + ".png.b64.txt", import.meta.url), "utf8").trim(), "base64"));
  assert.match(sh("python3", ["-c", "import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.load();print(im.size)", p]), /\(837, 689\)/);
}
// pricing + both craft guides link the samples in their own language, with a deep link that opens the matching format
const guides = { "photo-to-cross-stitch-pixel-pattern": ["cross-stitch", "stitch"], "photo-to-perler-bead-pattern": ["bead", "bead"] };
for (const l of LOCALES) {
  const get = async (p) => (await fetchRaw(p)).text();
  const pr = await get(localPath(l.code, "/pricing"));
  for (const [, [file, k]] of Object.entries(guides)) { assert.ok(pr.includes('href="/samples/' + file + "-chart-sample-" + l.code + '.pdf"'), l.code + " pricing links the " + k + " sample"); assert.ok(pr.includes('src="/static/sample-' + k + '.png"'), l.code + " pricing shows the " + k + " preview"); }
  assert.match(pr, /<img [^>]*alt="[^"]{20,}"/);
  for (const [slug, [file, k]] of Object.entries(guides)) {
    const path = localPath(l.code, "/" + slug), g = await get(path);
    assert.ok(g.includes('href="/samples/' + file + "-chart-sample-" + l.code + '.pdf"'), l.code + " " + slug + " links its sample");
    assert.ok(g.includes('src="/static/sample-' + k + '.png"'), l.code + " " + slug + " shows its preview");
    assert.ok(new RegExp('href="[^"]*/app\\?[^"]*format=' + k + '[&"]').test(g), l.code + " " + slug + " CTA opens the " + k + " export format");
    assert.match(g, /Preview free|預覽免費|プレビューは無料|Vista previa gratis|Prévia grátis|Vorschau kostenlos/, l.code + " CTA says export needs Pro");
  }
}
console.log("samples tests passed");
