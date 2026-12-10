// Local server for browser tests: the real worker code (text imports inlined) on an in-memory D1.
// node tests/dev-server.mjs [port]   (default 8799)
import { DatabaseSync } from "node:sqlite";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path"; import { tmpdir } from "node:os"; import { pathToFileURL, fileURLToPath } from "node:url"; import http from "node:http";
const src = fileURLToPath(new URL("../src/", import.meta.url)), PORT = +(process.argv[2] || 8799);
let w = readFileSync(src + "worker.js", "utf8")
  .replace(/import APP_JS from .*\n/, "const APP_JS=" + JSON.stringify(readFileSync(src + "static/app.js.txt", "utf8")) + ";\n")
  .replace(/import STYLE_CSS from .*\n/, "const STYLE_CSS=" + JSON.stringify(readFileSync(src + "static/style.css.txt", "utf8")) + ";\n")
  .replace(/import OG_PNG_B64 from .*\n/, "const OG_PNG_B64=" + JSON.stringify(readFileSync(src + "static/og.png.b64.txt", "utf8")) + ";\n")
  .replace(/import CJK_JA from .*\n/, "const CJK_JA=" + JSON.stringify(readFileSync(src + "static/cjk-ja.json.txt", "utf8")) + ";\n")
  .replace(/import CJK_ZH from .*\n/, "const CJK_ZH=" + JSON.stringify(readFileSync(src + "static/cjk-zh.json.txt", "utf8")) + ";\n")
  .replace(/import SAMPLE_STITCH_B64 from .*\n/, "const SAMPLE_STITCH_B64=" + JSON.stringify(readFileSync(src + "static/sample-stitch.png.b64.txt", "utf8")) + ";\n")
  .replace(/import SAMPLE_BEAD_B64 from .*\n/, "const SAMPLE_BEAD_B64=" + JSON.stringify(readFileSync(src + "static/sample-bead.png.b64.txt", "utf8")) + ";\n")
  .replace('from "./samples.js"', "from " + JSON.stringify(pathToFileURL(src + "samples.js").href))
  .replace('from "./pages.js"', "from " + JSON.stringify(pathToFileURL(src + "pages.js").href))
  .replace('from "./i18n.js"', "from " + JSON.stringify(pathToFileURL(src + "i18n.js").href));
const f = join(mkdtempSync(join(tmpdir(), "psv-")), "worker.mjs"); writeFileSync(f, w);
const worker = (await import(pathToFileURL(f).href)).default;
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
// a Pro key that exists only in this in-memory database, so the browser test can exercise Pro exports locally (PS_TEST_LICENSE=PS-DEVT-ESTK-EYAA-AAAA)
db.prepare("INSERT INTO licenses (key,plan,status,provider,external_id,expires_at,created_at) VALUES (?,?,?,?,?,NULL,?)").run("PS-DEVT-ESTK-EYAA-AAAA", "pro", "active", "manual", "dev-1", new Date().toISOString());
// Pro pass keys (plan 'pass' = expires): 2.5 days left, 20 hours left, already ended (browser test of the pass UI)
for (const [k, ms] of [["PS-PASS-LONG-AAAA-AAAA", 60 * 3600e3], ["PS-PASS-SOON-AAAA-AAAA", 20 * 3600e3], ["PS-PASS-ENDD-AAAA-AAAA", -3600e3]]) db.prepare("INSERT INTO licenses (key,plan,status,provider,external_id,expires_at,created_at) VALUES (?,?,?,?,?,?,?)").run(k, "pass", "active", "manual", k, new Date(Date.now() + ms).toISOString(), new Date().toISOString());
const DB = { prepare(sql) { let args = []; const st = { bind(...a) { args = a; return st; }, async first() { return db.prepare(sql).get(...args) ?? null; }, async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; } };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request("http://127.0.0.1:" + PORT + req.url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) }), { DB, HASH_SALT: "x", ...JSON.parse(process.env.PS_DEV_ENV || "{}") });
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(PORT, "127.0.0.1", () => console.log("listening " + PORT));
