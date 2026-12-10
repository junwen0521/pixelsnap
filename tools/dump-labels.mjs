// prints the characters used by the ja / zh PDF labels (and the footer / symbols) as JSON, for tools/build-cjk.py
import { loadCore } from "../tests/harness.mjs";
const C = loadCore();
const out = {};
for (const lang of ["ja", "zh"]) {
  const s = Object.values(C.PDF_L[lang]).join("") + "0123456789 ·×.,:()-/#" + Object.values(C.PDF_L.en).join("");
  out[lang] = [...new Set(s)].filter((c) => c.charCodeAt(0) > 126 || c.charCodeAt(0) < 32 ? c.charCodeAt(0) > 126 : false).join("");
}
console.log(JSON.stringify(out));
