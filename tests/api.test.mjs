// Worker API + pages: free limits, Pro gating, Polar keys (mocked), anti-sharing, i18n routes, SEO.
// node tests/api.test.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import worker from "./load-worker.mjs";
const mkDB = () => { const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  return { _db: db, prepare(sql) { let args = []; const st = { bind(...a) { args = a; return st; }, async first() { return db.prepare(sql).get(...args) ?? null; }, async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; } }; };
const DB = mkDB();
const env = { DB, HASH_SALT: "x" };
const dev = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const call = async (path, init = {}, e = env, ip = "1.2.3.4") => { init.headers = Object.assign({ "cf-connecting-ip": ip }, init.headers || {}); const r = await worker.fetch(new Request("https://t" + path, init), e); const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch {} return { s: r.status, txt, j, h: r.headers }; };
const exp = (body, d, ip, e) => call("/api/export", { method: "POST", body: JSON.stringify(body), headers: d ? { "x-device": d } : {} }, e, ip);
const free = { width: 48, scale: 4, palette: "pico8", dither: "bayer", kind: "single", frames: 1 };

// free limit is on output WIDTH (what every page says); height only has a safety cap
{
  const ip = "7.7.7.77", d1 = dev(9001), d2 = dev(9002), d3 = dev(9003), d4 = dev(9004), d5 = dev(9005);
  const portrait = await exp({ ...free, width: 56, height: 75 }, d1, ip);
  assert.equal(portrait.s, 200, "3:4 portrait at width 56 (56x75) exports for free");
  const tall = await exp({ ...free, width: 64, height: 512 }, d2, ip);
  assert.equal(tall.s, 200, "64x512 (1:8 portrait) still free");
  const wide = await exp({ ...free, width: 65, height: 40 }, d3, ip);
  assert.equal(wide.s, 402); assert.deepEqual(wide.j.features, ["width"]); assert.match(wide.j.message, /output width over 64 px \(yours: 65 px\)/, "402 states the real reason");
  const huge = await exp({ ...free, width: 64, height: 5000 }, d4, ip);
  assert.equal(huge.s, 402); assert.deepEqual(huge.j.features, ["height"]); assert.match(huge.j.message, /px tall/, "height safety cap");
  const legacy = await exp({ ...free, width: 64 }, d5, ip);
  assert.equal(legacy.s, 200, "old clients that send only width still work");
}
console.log("ok   free limit is on output width only; height has a safety cap; 402 message states the reason");

// pages, both languages
for (const p of ["/", "/app", "/pricing", "/ai-pixel-art-fix", "/sprite-sheet-export", "/license", "/privacy", "/terms", "/success"]) {
  for (const pre of ["", "/zh-tw"]) {
    const r = await call(pre + (pre && p === "/" ? "" : p));
    assert.equal(r.s, 200, pre + p); assert.match(r.txt, pre ? /lang="zh-Hant-TW"/ : /lang="en"/, pre + p);
    if (p !== "/success") assert.match(r.txt, /hreflang="x-default"/, pre + p);
    assert.match(r.txt, /wuyoung877@gmail\.com/, "contact on " + pre + p);
  }
}
assert.equal((await call("/nope")).s, 404); assert.equal((await call("/zh-tw/nope")).s, 404);
const sm = (await call("/sitemap.xml")).txt; assert.match(sm, /\/zh-tw\/pricing/); assert.match(sm, /hreflang="en"/);
assert.doesNotMatch((await call("/")).txt, /Unity \/ Godot 可讀|Unity\/Godot-readable/);
assert.doesNotMatch((await call("/terms")).txt, /待用戶確認|Pending owner/); assert.doesNotMatch((await call("/zh-tw/pricing")).txt, /待用戶確認/);
console.log("ok   pages (en + zh-tw) 200, hreflang, sitemap, contact, refund marked pending");

// free quota: 15 per device, IP ceiling 30, scripts without device id get 15 per IP
let st = (await call("/api/status", { headers: { "x-device": dev(1) } })).j;
assert.equal(st.plan, "free"); assert.equal(st.remaining, 15); assert.match(st.resetAt, /T00:00:00\.000Z$/);
for (let i = 0; i < 15; i++) assert.equal((await exp(free, dev(1))).s, 200);
assert.equal((await exp(free, dev(1))).s, 429, "16th export same device");
assert.equal((await exp(free, dev(2))).s, 200, "another browser on the same (shared) IP is not blocked");
for (let n = 3; n < 30; n++) await exp(free, dev(n));
assert.equal((await exp(free, dev(99))).s, 429, "IP ceiling 30");
for (let i = 0; i < 15; i++) assert.equal((await exp(free, null, "9.9.9.9")).s, 200);
assert.equal((await exp(free, null, "9.9.9.9")).s, 429, "no device id -> 15 per IP");
console.log("ok   free quota per device (15), IP ceiling (30), no-device (15), resetAt");

// Pro gating (fresh IP)
const g = async (b) => (await exp({ ...free, ...b }, dev(500), "5.5.5.5"));
assert.equal((await g({ gridfix: true })).s, 200, "grid fix is free up to 64 px");
for (const [b, f] of [[{ width: 65 }, "width"], [{ scale: 5 }, "scale"], [{ kind: "sheet", frames: 3 }, "spritesheet"], [{ palette: "nes" }, "palette"], [{ dither: "floyd" }, "dither"]]) {
  const r = await g(b); assert.equal(r.s, 402, JSON.stringify(b)); assert.ok(r.j.features.includes(f));
}
console.log("ok   Pro features still gated server-side (402)");

// PS- keys (manual) + anti-sharing
DB._db.prepare("INSERT INTO licenses (key,plan,status,provider,external_id,expires_at,created_at) VALUES ('PS-TEST-AAAA-BBBB-CCCC','pro','active','manual','m-1',NULL,'now')").run();
const pk = { "x-license": "PS-TEST-AAAA-BBBB-CCCC" };
for (let n = 0; n < 6; n++) assert.equal((await call("/api/export", { method: "POST", body: JSON.stringify({ ...free, width: 256, kind: "sheet", frames: 9 }), headers: { ...pk, "x-device": dev(1000 + n) } }, env, "6.6.6.6")).j.plan, "pro");
assert.equal((await call("/api/export", { method: "POST", body: JSON.stringify(free), headers: { ...pk, "x-device": dev(1100) } }, env, "6.6.6.6")).s, 403, "7th browser same day refused");
assert.equal((await call("/api/export", { method: "POST", body: JSON.stringify(free), headers: { ...pk, "x-device": dev(1000) } }, env, "6.6.6.6")).j.plan, "pro", "known browser still fine");
assert.equal((await call("/api/license/activate", { method: "POST", body: JSON.stringify({ key: "ps-test-aaaa-bbbb-cccc" }), headers: { "x-device": dev(1000) } })).j.ok, true, "lower-case key accepted");
console.log("ok   PS- license, case-insensitive, 6 browsers/day limit");


// export formats: PNG is free, every other format is Pro and is refused on the server without using the free quota
{
  const ip = "8.8.4.4", FM = ["svg", "indexed", "palette", "stitch", "bead", "csv"];
  const dv = dev(7000), s0 = (await call("/api/status", { headers: { "x-device": dv } }, env, ip)).j.remaining;
  for (const f of FM) {
    const r = await exp({ ...free, format: f }, dv, ip);
    assert.equal(r.s, 402, f); assert.deepEqual(r.j.features, ["format"], f); assert.match(r.j.message, new RegExp("export formats other than PNG are Pro \\(" + f + "\\)"), f);
  }
  assert.equal((await call("/api/status", { headers: { "x-device": dv } }, env, ip)).j.remaining, s0, "refused formats do not use the free quota");
  const mixed = await exp({ ...free, format: "svg", width: 80, palette: "nes" }, dv, ip);
  assert.equal(mixed.s, 402); assert.deepEqual(mixed.j.features.sort(), ["format", "palette", "width"]);
  assert.equal((await exp({ ...free, format: "png" }, dv, ip)).s, 200, "explicit png is free");
  assert.equal((await exp({ ...free }, dev(7001), ip)).s, 200, "no format = png (old clients)");
  assert.equal((await exp({ ...free, format: "SVG" }, dev(7002), ip)).s, 400, "format names are exact");
  assert.equal((await exp({ ...free, format: "gif" }, dev(7002), ip)).j.error, "bad_format");
  assert.equal((await exp({ ...free, format: "../x" }, dev(7002), ip)).s, 400);
  for (const [i, f] of ["png", ...FM].entries()) { const r = await call("/api/export", { method: "POST", body: JSON.stringify({ ...free, width: 200, scale: 8, format: f }), headers: { ...pk, "x-device": dev(1000 + (i % 6)) } }, env, "6.6.6.6"); assert.equal(r.s, 200, "Pro key exports " + f); assert.equal(r.j.plan, "pro"); assert.equal(r.j.format, f); }
  assert.equal((await call("/api/export", { method: "POST", body: JSON.stringify({ ...free, format: "nope" }), headers: { ...pk, "x-device": dev(1000) } }, env, "6.6.6.6")).s, 400, "Pro key: unknown format still 400");
}
console.log("ok   export formats: free users get 402 (reason names the format, quota untouched), Pro key allowed, unknown format 400");

// Polar license keys with a mocked Polar API
const ORG = "11111111-2222-4333-8444-555555555555";
const penv = { ...env, POLAR_ORGANIZATION_ID: ORG, POLAR_CHECKOUT_URL_MONTHLY: "https://buy.polar.sh/polar_cl_m", POLAR_CHECKOUT_URL_YEARLY: "https://buy.polar.sh/polar_cl_y", POLAR_PORTAL_URL: "https://polar.sh/pixelsnap/portal" };
let polarCalls = 0, polarMode = "granted";
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith("https://api.polar.sh/v1/customer-portal/license-keys/validate")) return realFetch(url, init);
  polarCalls++; const b = JSON.parse(init.body);
  if (polarMode === "down") return new Response("oops", { status: 503 });
  if (b.key === "PIXELSNAP-GOOD-0001" && b.organization_id === ORG && polarMode === "granted") return Response.json({ organization_id: ORG, benefit_id: "b", status: "granted", expires_at: null });
  if (b.key === "OTHER-ORG-KEY-0001") return Response.json({ organization_id: "99999999-2222-4333-8444-555555555555", benefit_id: "b", status: "granted" });
  return Response.json({ detail: "not found" }, { status: 404 });
};
const act = (key, e = penv) => call("/api/license/activate", { method: "POST", body: JSON.stringify({ key }), headers: { "x-device": dev(2000) } }, e);
assert.equal((await act("PIXELSNAP-GOOD-0001")).j.provider, "polar");
const before = polarCalls; await act("PIXELSNAP-GOOD-0001"); assert.equal(polarCalls, before, "cached for 6 h");
assert.equal((await act("NOPE-NOPE-0001")).s, 404); assert.equal((await act("OTHER-ORG-KEY-0001")).s, 404, "key from another Polar org is rejected");
assert.equal((await act("PIXELSNAP-GOOD-0001", { ...env })).s, 404, "Polar keys ignored when Polar is not configured");
DB._db.prepare("UPDATE ext_licenses SET checked_at = ?").run(new Date(Date.now() - 7 * 3600e3).toISOString());
polarMode = "down"; assert.equal((await act("PIXELSNAP-GOOD-0001")).j.ok, true, "Polar outage: grace period");
polarMode = "revoked"; assert.equal((await act("PIXELSNAP-GOOD-0001")).s, 404, "revoked after subscription ends");
globalThis.fetch = realFetch;
let ck = (await call("/api/checkout?plan=yearly", {}, penv)).j; assert.equal(ck.provider, "polar"); assert.equal(ck.url, "https://buy.polar.sh/polar_cl_y");
st = (await call("/api/status", {}, penv)).j; assert.equal(st.manage, "https://polar.sh/pixelsnap/portal");
assert.match((await call("/license", {}, penv)).txt, /polar\.sh\/pixelsnap\/portal/);
assert.match((await call("/pricing", {}, penv)).txt, /class="btn buy"/);
assert.equal((await call("/api/checkout?plan=monthly")).s, 503, "no provider -> coming soon");
assert.match((await call("/pricing")).txt, /Coming soon/);
console.log("ok   Polar: validate, org check, cache, grace, revoke, checkout, portal link");
console.log("api tests passed");
