// Pro pass (one-time, expires, no renewal): config flag, Polar key validation with expiry, one-time webhooks, pages in 6 locales.
// node tests/pass.test.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import worker from "./load-worker.mjs";
import { MISSES, ALL, localPath } from "../src/i18n.js";
import { renderPage } from "../src/pages.js";

const mkDB = () => { const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
  return { _db: db, prepare(sql) { let args = []; const st = { bind(...a) { args = a; return st; }, async first() { return db.prepare(sql).get(...args) ?? null; }, async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; } }; };
const DB = mkDB();
const dev = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const call = async (path, init = {}, e, ip = "1.2.3.4") => { init.headers = Object.assign({ "cf-connecting-ip": ip }, init.headers || {}); const r = await worker.fetch(new Request("https://t" + path, init), e); const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch {} return { s: r.status, txt, j, h: r.headers }; };

const ORG = "11111111-2222-4333-8444-555555555555", PRO_B = "aaaaaaaa-0000-4000-8000-000000000001", PASS_B = "bbbbbbbb-0000-4000-8000-000000000002";
const base = { DB, HASH_SALT: "x", POLAR_ORGANIZATION_ID: ORG, POLAR_CHECKOUT_URL_MONTHLY: "https://buy.polar.sh/polar_cl_m", POLAR_CHECKOUT_URL_YEARLY: "https://buy.polar.sh/polar_cl_y", POLAR_PORTAL_URL: "https://polar.sh/pixelsnap/portal" };
const ON = { ...base, PASS_ENABLED: "1", POLAR_CHECKOUT_URL_PASS: "https://buy.polar.sh/polar_cl_pass", POLAR_PASS_BENEFIT_ID: PASS_B, POLAR_BENEFIT_ID: PRO_B };
const OFF = { ...base, POLAR_BENEFIT_ID: PRO_B };
const iso = (ms) => new Date(Date.now() + ms).toISOString();

// ---- mocked Polar validate API ----
const keys = {}; // key -> { benefit_id, status, expires_at } ; absent = 404
let polarCalls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith("https://api.polar.sh/v1/customer-portal/license-keys/validate")) return realFetch(url, init);
  polarCalls++; const b = JSON.parse(init.body); const k = keys[b.key];
  if (!k || b.organization_id !== ORG) return Response.json({ detail: "not found" }, { status: 404 });
  if (b.benefit_id && b.benefit_id !== k.benefit_id) return Response.json({ detail: "not found" }, { status: 404 });
  return Response.json({ organization_id: ORG, status: "granted", expires_at: null, ...k });
};
const act = (key, e = ON, d = 3000) => call("/api/license/activate", { method: "POST", body: JSON.stringify({ key }), headers: { "x-device": dev(d) } }, e);
const status = (key, e = ON, d = 3000) => call("/api/status", { headers: { "x-license": key, "x-device": dev(d) } }, e);

// 1. flag off: nothing about the pass is sold or shown, and a pass key is not accepted
keys["PASS-OFF-0001"] = { benefit_id: PASS_B, expires_at: iso(2 * 864e5) };
keys["PIXELSNAP-PRO-0001"] = { benefit_id: PRO_B, expires_at: null };
for (const e of [OFF, { ...ON, PASS_ENABLED: "0" }, { ...ON, PASS_ENABLED: undefined }, { ...ON, POLAR_CHECKOUT_URL_PASS: "" }, { ...ON, POLAR_PASS_BENEFIT_ID: "" }, { ...ON, POLAR_ORGANIZATION_ID: "", POLAR_CHECKOUT_URL_MONTHLY: "" , POLAR_CHECKOUT_URL_YEARLY: ""}]) {
  assert.equal((await call("/api/checkout?plan=pass", {}, e)).s, 503, "pass checkout unavailable while off / half-configured");
  assert.equal((await call("/api/status", {}, e)).j.pass_offer, undefined);
}
for (const p of ["/pricing", "/", "/app", "/terms", "/license", "/photo-to-cross-stitch-pixel-pattern", "/success?pass=1"]) {
  const t = (await call(p, {}, OFF)).txt; assert.doesNotMatch(t, /Pro pass|id="pass"|passbox|passNote/i, "no pass text on " + p + " while off");
}
assert.equal((await act("PASS-OFF-0001", OFF)).s, 404, "pass benefit key refused while POLAR_PASS_BENEFIT_ID is unset and POLAR_BENEFIT_ID is set");
assert.equal((await act("PIXELSNAP-PRO-0001", OFF)).j.ok, true, "monthly/yearly Pro keys unaffected");
assert.equal((await act("PIXELSNAP-PRO-0001", OFF)).j.kind, "pro");
console.log("ok   flag off (or half configured): no pass anywhere, checkout 503, pass keys refused, Pro keys unchanged");

// 2. flag on: checkout + status + activation of a 3-day pass
let r = await call("/api/checkout?plan=pass", {}, ON); assert.equal(r.s, 200); assert.equal(r.j.url, "https://buy.polar.sh/polar_cl_pass"); assert.equal(r.j.kind, "pass");
assert.equal((await call("/api/checkout?plan=monthly", {}, ON)).j.url, "https://buy.polar.sh/polar_cl_m");
assert.equal((await call("/api/checkout?plan=yearly", {}, ON)).j.url, "https://buy.polar.sh/polar_cl_y");
r = await call("/api/status", {}, ON); assert.deepEqual(r.j.pass_offer, { days: 3, price_usd: "3" }); assert.equal(r.j.plan, "free");
r = await call("/api/status", {}, { ...ON, PASS_DAYS: "7", PASS_PRICE_USD: "3.50" }); assert.deepEqual(r.j.pass_offer, { days: 7, price_usd: "3.50" });
r = await call("/api/status", {}, { ...ON, PASS_DAYS: "1", PASS_PRICE_USD: "<b>" }); assert.deepEqual(r.j.pass_offer, { days: 2, price_usd: "3" }, "days clamped to 2..14, price must be a plain number");
keys["PASS-GOOD-0001"] = { benefit_id: PASS_B, expires_at: iso(3 * 864e5 - 60e3) };
r = await act("PASS-GOOD-0001"); assert.equal(r.j.ok, true); assert.equal(r.j.kind, "pass"); assert.equal(r.j.provider, "polar"); assert.ok(Date.parse(r.j.expires_at) > Date.now() + 2.9 * 864e5);
r = await status("PASS-GOOD-0001"); assert.equal(r.j.plan, "pro"); assert.equal(r.j.kind, "pass"); assert.ok(r.j.expires_at);
const ex = await call("/api/export", { method: "POST", body: JSON.stringify({ width: 200, scale: 8, palette: "nes", dither: "floyd", format: "stitch", kind: "single" }), headers: { "x-license": "PASS-GOOD-0001", "x-device": dev(3000) } }, ON);
assert.equal(ex.s, 200); assert.equal(ex.j.plan, "pro"); assert.equal(ex.j.format, "stitch");
assert.equal((await act("PIXELSNAP-PRO-0001")).j.kind, "pro", "Pro keys still Pro with the pass on");
assert.equal((await status("PIXELSNAP-PRO-0001")).j.expires_at, null);
console.log("ok   flag on: checkout url, status offer (days/price clamped), pass key activates as Pro with kind=pass and its expiry, all Pro exports allowed");

// 3. expiry
keys["PASS-SOON-0001"] = { benefit_id: PASS_B, expires_at: iso(1500) };
assert.equal((await act("PASS-SOON-0001")).j.ok, true);
await new Promise((res) => setTimeout(res, 1700));
assert.equal((await act("PASS-SOON-0001")).s, 404, "expired by our own clock even while Polar's answer is cached");
assert.equal((await status("PASS-SOON-0001")).j.plan, "free");
const ex2 = await call("/api/export", { method: "POST", body: JSON.stringify({ width: 200, format: "svg" }), headers: { "x-license": "PASS-SOON-0001", "x-device": dev(3000) } }, ON);
assert.equal(ex2.s, 402, "an expired pass no longer exports Pro features");
keys["PASS-PAST-0001"] = { benefit_id: PASS_B, expires_at: iso(-3600e3) };
assert.equal((await act("PASS-PAST-0001")).s, 404, "Polar says granted but expires_at is in the past");
keys["PASS-REV-0001"] = { benefit_id: PASS_B, status: "revoked", expires_at: iso(864e5) };
assert.equal((await act("PASS-REV-0001")).s, 404, "revoked (refund) pass");
console.log("ok   expiry: enforced locally on cached answers, past expiry and revoked keys refused");

// 4. fail closed on a mis-set benefit; cache TTL 1 h for pass vs 6 h for Pro; Polar outage grace
keys["PASS-FOREVER-1"] = { benefit_id: PASS_B, expires_at: null };
keys["PASS-LONG-0001"] = { benefit_id: PASS_B, expires_at: iso(365 * 864e5) };
assert.equal((await act("PASS-FOREVER-1")).s, 404, "pass benefit without an expiry is never honoured");
assert.equal((await act("PASS-LONG-0001")).s, 404, "pass benefit with a year-long expiry is never honoured");
const c0 = polarCalls; await act("PASS-GOOD-0001"); assert.equal(polarCalls, c0, "pass answer cached");
const ago = (ms) => new Date(Date.now() - ms).toISOString();
DB._db.prepare("UPDATE ext_licenses SET checked_at = ?").run(ago(2 * 3600e3));
const c1 = polarCalls; await act("PIXELSNAP-PRO-0001"); assert.equal(polarCalls, c1, "Pro key: 2 h old answer still fresh (6 h)");
await act("PASS-GOOD-0001"); assert.equal(polarCalls, c1 + 1, "pass key: 2 h old answer re-checked (1 h)");
assert.equal(DB._db.prepare("SELECT COUNT(*) AS n FROM ext_licenses WHERE provider = 'polar-pass'").get().n >= 1, true, "pass rows are marked in the cache");
keys["PASS-GOOD-0001"].status = "revoked"; DB._db.prepare("UPDATE ext_licenses SET checked_at = ?").run(ago(2 * 3600e3));
assert.equal((await act("PASS-GOOD-0001")).s, 404, "refund -> revoked is noticed within the hour");
keys["PASS-GOOD-0001"].status = "granted";
console.log("ok   fail-closed on pass benefit without / with too-long expiry; pass re-checked hourly; Pro cache unchanged");

// 5. only a pass benefit may carry the short expiry: pro benefit key with expires_at behaves as before
keys["PIXELSNAP-PRO-EXP"] = { benefit_id: PRO_B, expires_at: iso(10 * 864e5) };
r = await act("PIXELSNAP-PRO-EXP"); assert.equal(r.j.ok, true); assert.equal(r.j.kind, "pro");
// no POLAR_BENEFIT_ID while a pass benefit id is set = misconfiguration: nothing from Polar is trusted (neither the pass nor "any org key" as Pro)
const NOBEN = { ...ON, POLAR_BENEFIT_ID: undefined };
assert.equal((await act("PIXELSNAP-PRO-0001", NOBEN)).s, 404, "missing POLAR_BENEFIT_ID + pass benefit: Pro key of the org is not accepted either");
keys["PASS-NB-0001"] = { benefit_id: PASS_B, expires_at: iso(864e5) };
assert.equal((await act("PASS-NB-0001", NOBEN)).s, 404, "pass key not recognised");
assert.equal((await call("/api/checkout?plan=pass", {}, NOBEN)).s, 503, "pass not sold");
assert.equal((await call("/api/status", {}, NOBEN)).j.pass_offer, undefined);
// no pass configured at all: unchanged legacy behaviour, any key of the org counts as Pro
const NOPASS = { ...base, POLAR_BENEFIT_ID: undefined };
assert.equal((await act("PIXELSNAP-PRO-0001", NOPASS)).j.kind, "pro");
console.log("ok   Pro keys unaffected by the pass benefit (with and without POLAR_BENEFIT_ID)");

// 6. Lemon Squeezy / Stripe one-time orders stay lifetime even with PASS_ENABLED=1 (the pass is a Polar product only); lifetime rows never get an expiry
const LS = { ...ON, LEMONSQUEEZY_WEBHOOK_SECRET: "lssecret", POLAR_CHECKOUT_URL_MONTHLY: "", POLAR_CHECKOUT_URL_YEARLY: "" };
const lsOrder = async (e, id, claim, upd = "t" + id) => { const body = JSON.stringify({ meta: { event_name: "order_created", custom_data: { claim } }, data: { id, attributes: { status: "paid", user_email: "a@b.c", updated_at: upd, first_order_item: {} } } });
  return call("/api/webhooks/lemonsqueezy", { method: "POST", body, headers: { "x-signature": createHmac("sha256", "lssecret").update(body).digest("hex") } }, e); };
const claimKey = async (e, claim) => (await call("/api/license/claim?claim=" + claim, {}, e)).j;
let c = crypto.randomUUID(); assert.equal((await lsOrder({ ...LS, PASS_ENABLED: undefined }, "501", c)).s, 200);
let k = await claimKey(LS, c); assert.equal(k.expires_at, null, "flag off: one-time order = lifetime"); assert.equal(k.kind, "pro");
c = crypto.randomUUID(); assert.equal((await lsOrder(LS, "502", c)).s, 200);
k = await claimKey(LS, c); assert.equal(k.expires_at, null, "PASS_ENABLED=1: Lemon one-time order is still lifetime"); assert.equal(k.kind, "pro"); assert.equal(k.plan, "pro");
// re-delivery of the same order (new updated_at) with the flag on must not add an expiry
assert.equal((await lsOrder(LS, "502", c, "later")).s, 200);
k = await claimKey(LS, c); assert.equal(k.expires_at, null, "lifetime row never gets an expiry");
r = await act(k.key, LS); assert.equal(r.j.ok, true); assert.equal(r.j.kind, "pro");
const SP = { ...ON, STRIPE_WEBHOOK_SECRET: "whsec_test" };
const stripe = async (e, evt) => { const body = JSON.stringify(evt), ts = Math.floor(Date.now() / 1000); return call("/api/webhooks/stripe", { method: "POST", body, headers: { "stripe-signature": "t=" + ts + ",v1=" + createHmac("sha256", "whsec_test").update(ts + "." + body).digest("hex") } }, e); };
c = crypto.randomUUID(); await stripe(SP, { id: "evt_p1", type: "checkout.session.completed", data: { object: { id: "cs_p1", payment_status: "paid", client_reference_id: c, customer_details: { email: "x@y.z" } } } });
k = await claimKey(SP, c); assert.equal(k.kind, "pro"); assert.equal(k.expires_at, null, "PASS_ENABLED=1: Stripe one-time order is still lifetime");
c = crypto.randomUUID(); await stripe(SP, { id: "evt_s1", type: "checkout.session.completed", data: { object: { id: "cs_s1", payment_status: "paid", subscription: "sub_9", client_reference_id: c, customer_details: { email: "x@y.z" } } } });
k = await claimKey(SP, c); assert.equal(k.kind, "pro"); assert.ok(Date.parse(k.expires_at) - Date.now() > 34 * 864e5, "subscriptions keep their 35 days");
console.log("ok   webhooks: Lemon/Stripe one-time orders stay lifetime with PASS_ENABLED=1; a lifetime row never gets an expiry; subscriptions untouched");

// 6b. misconfiguration of the benefit ids (M1)
keys["PASS-30D-0001"] = { benefit_id: PASS_B, expires_at: iso(30 * 864e5) };
keys["PASS-5D-0001"] = { benefit_id: PASS_B, expires_at: iso(5 * 864e5) };
keys["PASS-4D-0001"] = { benefit_id: PASS_B, expires_at: iso((4 - 0.01) * 864e5) };
keys["OTHER-BEN-0001"] = { benefit_id: "cccccccc-0000-4000-8000-000000000003", expires_at: null };
keys["PRO-SUB-0001"] = { benefit_id: PRO_B, expires_at: null };
assert.equal((await act("PASS-30D-0001")).s, 404, "pass benefit with a 30-day expiry, PASS_DAYS=3: refused");
assert.equal((await act("PASS-5D-0001")).s, 404, "5 days > 3 + 1: refused");
assert.equal((await act("PASS-4D-0001")).j.kind, "pass", "just under 3 + 1 days: accepted");
assert.equal((await act("PASS-30D-0001", { ...ON, PASS_DAYS: "30" })).s, 404, "PASS_DAYS is clamped to 14, so a 30-day expiry is still too long");
assert.equal((await act("PASS-30D-0001", { ...ON, POLAR_PASS_BENEFIT_ID: PRO_B })).s, 404, "pass benefit id == Pro benefit id: a Pro subscription key is not turned into a pass");
assert.equal((await act("PRO-SUB-0001", { ...ON, POLAR_PASS_BENEFIT_ID: PRO_B })).j.kind, "pro", "...it stays a normal Pro key");
assert.equal((await call("/api/checkout?plan=pass", {}, { ...ON, POLAR_PASS_BENEFIT_ID: PRO_B })).s, 503);
assert.equal((await act("OTHER-BEN-0001")).s, 404, "a key of some other benefit of the org is not Pro when the pass is configured");
assert.equal((await act("PIXELSNAP-PRO-0001")).j.kind, "pro");
keys["PASS-GOOD2-001"] = { benefit_id: PASS_B, expires_at: iso(2 * 864e5) };
assert.equal((await act("PASS-GOOD2-001")).j.kind, "pass");
// the misconfiguration warning is logged once per isolate (in a fresh process), not on every request
{
  const { execFileSync } = await import("node:child_process");
  const snippet = 'const w = (await import(' + JSON.stringify(new URL("./load-worker.mjs", import.meta.url).href) + ')).default; const warns = []; console.warn = (m) => warns.push(String(m));' +
    'const env = { POLAR_ORGANIZATION_ID: "o", POLAR_CHECKOUT_URL_MONTHLY: "m", PASS_ENABLED: "1", POLAR_CHECKOUT_URL_PASS: "u", POLAR_PASS_BENEFIT_ID: "p" };' +
    'for (let i = 0; i < 3; i++) await w.fetch(new Request("https://t/api/checkout?plan=pass"), env);' +
    'const env2 = { ...env, POLAR_BENEFIT_ID: "p" }; for (let i = 0; i < 3; i++) await w.fetch(new Request("https://t/api/checkout?plan=pass"), env2);' +
    'console.log(JSON.stringify(warns));';
  const out = execFileSync(process.execPath, ["--input-type=module", "-e", snippet], { encoding: "utf8" }).trim().split("\n").pop();
  const warns = JSON.parse(out);
  assert.equal(warns.filter((m) => /POLAR_BENEFIT_ID is not set/.test(m)).length, 1, "one warning for missing Pro benefit id");
  assert.equal(warns.filter((m) => /equals POLAR_PASS_BENEFIT_ID/.test(m)).length, 1, "one warning for equal ids");
}
console.log("ok   misconfiguration: expiry cap PASS_DAYS+1, equal benefit ids, missing Pro benefit id, other-benefit keys, warnings once");

// 7. pages in all six locales (copy placeholders filled, no English fallbacks, native strings present)
MISSES.clear();
const expect = { en: /Pro pass · 3 days[\s\S]*US\$3<small class="once">one-time/, zh: /Pro 通行證・3 天[\s\S]*US\$3<small class="once">一次付清/, ja: /Proパス・3日間[\s\S]*US\$3<small class="once">買い切り（1回払い）/, es: /Pase Pro · 3 días[\s\S]*US\$3<small class="once">pago único/, pt: /Passe Pro · 3 dias[\s\S]*US\$3<small class="once">pagamento único/, de: /Pro-Pass · 3 Tage[\s\S]*US\$3<small class="once">einmalig/ };
for (const l of ALL) {
  const t = (await call(localPath(l, "/pricing"), {}, ON)).txt;
  assert.match(t, expect[l], l + " pass card");
  assert.match(t, /id="pass"/); assert.match(t, /href="https:\/\/buy\.polar\.sh\/polar_cl_pass"/); assert.match(t, /class="grid3 grid4"/);
  assert.doesNotMatch(t, /\{days\}|\{price\}|undefined|NaN/, l + " unfilled placeholders");
  assert.equal((t.match(/class="btn buy"/g) || []).length, 3, l + ": monthly, yearly and pass buttons");
  assert.match(t, /name="description" content="[^"]*US\$3/, l + " meta description mentions the pass");
  const s = (await call(localPath(l, "/success") + "?pass=1", {}, ON)).txt; assert.match(s, /id="passNote"/, l + " success note"); assert.match(s, />[^<]*\b3\b[^<]*</);
  assert.doesNotMatch((await call(localPath(l, "/success"), {}, ON)).txt, /passNote/, l + " plain success page has no pass note");
  const g = (await call(localPath(l, "/photo-to-cross-stitch-pixel-pattern"), {}, ON)).txt; assert.match(g, /class="card ctabox passbox"[^>]*>[\s\S]*#pass/, l + " craft guide pass box");
  assert.doesNotMatch((await call(localPath(l, "/image-to-pixel-art"), {}, ON)).txt, /passbox/, l + " non-craft guide has no pass box");
}
assert.deepEqual([...MISSES], [], "every pass string is translated: " + [...MISSES].join("; "));
// 7 days / US$3.50 are used wherever the copy mentions them
const t7 = (await call("/de/pricing", {}, { ...ON, PASS_DAYS: "7", PASS_PRICE_USD: "3.50" })).txt; assert.match(t7, /Pro-Pass · 7 Tage/); assert.match(t7, /US\$3\.50/); assert.match(t7, /7-Tage-Pass kaufen/);
// refund and terms wording is honest about a used pass; license help says there is nothing to cancel
for (const l of ["en", "zh"]) {
  const pr = (await call(localPath(l, "/pricing"), {}, ON)).txt, tm = (await call(localPath(l, "/terms"), {}, ON)).txt, lc = (await call(localPath(l, "/license"), {}, ON)).txt;
  assert.match(pr, l === "en" ? /A pass whose key has been activated is not refundable/ : /授權碼已啟用的通行證不退款/); assert.match(tm, l === "en" ? /does not renew/ : /不會自動續約/); assert.match(lc, l === "en" ? /nothing to cancel/ : /不需要取消/);
}
assert.match((await call("/", {}, ON)).txt, /"name":"Pro pass \(3 days, one-time\)"/, "structured data lists the pass offer");
assert.doesNotMatch((await call("/", {}, OFF)).txt, /Pro pass/);
assert.ok(renderPage("/pricing", { origin: "https://x", lang: "en" }), "renderPage works without pass opts (other tests call it this way)");
// card order: Free, Pro monthly, Pro yearly, Pro pass
{
  const pr = (await call("/pricing", {}, ON)).txt;
  const pos = ["<h2>Free</h2>", "<h2>Pro monthly</h2>", "<h2>Pro yearly</h2>", 'id="pass"'].map((s) => pr.indexOf(s));
  assert.ok(pos.every((x) => x >= 0) && pos[0] < pos[1] && pos[1] < pos[2] && pos[2] < pos[3], "card order Free, Monthly, Yearly, Pass: " + pos);
  assert.match(pr, /id="monthly"/, "monthly card has an anchor for the Keep Pro link");
  assert.match(pr, /Includes cross-stitch & bead chart PDFs and colour CSV/);
  assert.match(pr, /Buying a second pass does not add days/);
  assert.match(pr, /Subscriptions: full refund within 7 days of your first purchase/);
  assert.match(pr, /This does not affect your rights under consumer law/);
  const tm = (await call("/terms", {}, ON)).txt; assert.match(tm, /Subscriptions: full refund on request/); assert.match(tm, /never activated in PixelSnap/);
  for (const l of ["ja", "es", "pt", "de"]) { const x = (await call(localPath(l, "/pricing"), {}, ON)).txt; assert.doesNotMatch(x, /Subscriptions: full refund|Pro pass: full refund within 7 days if the key was never used/, l + " refund text translated"); }
  const lbl = (s) => (s.match(/Open the tool<\/a> <a[^>]*>([^<]*)<\/a>/) || [])[1];
  assert.equal(lbl((await call("/success?pass=1", {}, ON)).txt), "Lost key", "pass success page: only Lost key");
  assert.equal(lbl((await call("/success", {}, ON)).txt), "Lost key / cancel");
}
console.log("ok   pages: 6 locales have the pass card, success note, craft-guide box, meta description; terms/license/refund wording; JSON-LD; no untranslated strings");

// 8. client script wiring (static checks; behaviour is covered by tests/ui.test.mjs)
const appjs = readFileSync(new URL("../src/static/app.js.txt", import.meta.url), "utf8");
for (const s of ["pass_offer", "j.kind === \"pass\"", "/pricing#pass", "ps_pass_until"]) assert.ok(appjs.includes(s), "app.js has " + s);
console.log("ok   client wiring present");
globalThis.fetch = realFetch;
console.log("pass tests passed");
