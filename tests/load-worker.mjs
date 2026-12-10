import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
const src = fileURLToPath(new URL("../src/", import.meta.url));
let w = readFileSync(join(src, "worker.js"), "utf8")
  .replace(/import APP_JS from .*\n/, 'const APP_JS="";\n').replace(/import STYLE_CSS from .*\n/, 'const STYLE_CSS="";\n').replace(/import OG_PNG_B64 from .*\n/, 'const OG_PNG_B64="iVBORw0KGgo=";\n')
  .replace(/import CJK_JA from .*\n/, 'const CJK_JA="{}";\n').replace(/import CJK_ZH from .*\n/, 'const CJK_ZH="{}";\n')
  .replace(/import SAMPLE_STITCH_B64 from .*\n/, 'const SAMPLE_STITCH_B64="iVBORw0KGgo=";\n').replace(/import SAMPLE_BEAD_B64 from .*\n/, 'const SAMPLE_BEAD_B64="iVBORw0KGgo=";\n')
  .replace('from "./samples.js"', 'from ' + JSON.stringify(pathToFileURL(join(src, "samples.js")).href))
  .replace('from "./pages.js"', 'from ' + JSON.stringify(pathToFileURL(join(src, "pages.js")).href))
  .replace('from "./i18n.js"', 'from ' + JSON.stringify(pathToFileURL(join(src, "i18n.js")).href));
const f = join(mkdtempSync(join(tmpdir(), "ps-")), "worker.mjs"); writeFileSync(f, w);
export default (await import(pathToFileURL(f).href)).default;
