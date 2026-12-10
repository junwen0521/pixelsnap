// Loads the image core straight out of src/static/app.js.txt (no copy to keep in sync).
import { readFileSync } from "node:fs";
export function loadCore() {
  const src = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
  const a = src.indexOf("  // ---------------- palettes"), b = src.indexOf("  var sources = []");
  if (a < 0 || b < 0) throw new Error("core markers not found in app.js.txt");
  globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
  const body = src.slice(a, b);
  const names = [...body.matchAll(/^  function (\w+)/gm)].map((m) => m[1]).concat([...body.matchAll(/^  var (\w+) =/gm)].map((m) => m[1]).filter((n) => n !== "CJ" && n !== "cjUsed"), ["PALETTES"]);
  return new Function("document", body + "\nreturn {" + names.join(",") + "};")({ createElement() { throw new Error("no DOM in tests"); } });
}
