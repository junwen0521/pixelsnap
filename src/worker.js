// PixelSnap — Cloudflare Worker (pages + API). (c) 2026 張俊文, MIT License.
import APP_JS from "./static/app.js.txt";
import STYLE_CSS from "./static/style.css.txt";
import OG_PNG_B64 from "./static/og.png.b64.txt";
import CJK_JA from "./static/cjk-ja.json.txt";
import CJK_ZH from "./static/cjk-zh.json.txt";
import SAMPLE_STITCH_B64 from "./static/sample-stitch.png.b64.txt";
import SAMPLE_BEAD_B64 from "./static/sample-bead.png.b64.txt";
import { SAMPLE_PDFS } from "./samples.js";
import { renderPage, SITEMAP_ENTRIES, localPath, lastmod, INDEXNOW_KEY, HEAD_JS } from "./pages.js";
import { BY, TABLE_LANGS, splitLocale, clientScript } from "./i18n.js";

const FREE_DAILY_EXPORTS = 15;      // per browser/device per UTC day
const IP_DAILY_CEILING = 30;       // per IP (/64 for IPv6) per UTC day: stops trivial resets without punishing shared IPs (schools, CGNAT)
const DEVICES_PER_KEY_PER_DAY = 6; // a Pro key used on more devices than this in one day is treated as shared
const DEFAULT_CONTACT = "wuyoung877@gmail.com";
const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function sha256(s) { return hex(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function newKey() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const b = crypto.getRandomValues(new Uint8Array(16));
  const s = [...b].map((x) => a[x % a.length]).join("");
  return "PS-" + s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8, 12) + "-" + s.slice(12, 16);
}
const today = () => new Date().toISOString().slice(0, 10);
// Free quota resets at 00:00 UTC (= 08:00 Taiwan time). The UI shows this time in the visitor's own time zone.
const nextResetIso = () => { const d = new Date(); d.setUTCHours(24, 0, 0, 0); return d.toISOString(); };

// ---------- payment provider config (all optional; empty = "即將開放") ----------
// Lemon Squeezy closed new sign-ups on 2026-11-16 and stops processing on 2027-03-31, so Polar is the default.
function checkoutConfig(env) {
  if (env.POLAR_CHECKOUT_URL_MONTHLY || env.POLAR_CHECKOUT_URL_YEARLY)
    return { provider: "polar", monthly: env.POLAR_CHECKOUT_URL_MONTHLY || null, yearly: env.POLAR_CHECKOUT_URL_YEARLY || null };
  if (env.LEMONSQUEEZY_CHECKOUT_URL_MONTHLY || env.LEMONSQUEEZY_CHECKOUT_URL_YEARLY)
    return { provider: "lemonsqueezy", monthly: env.LEMONSQUEEZY_CHECKOUT_URL_MONTHLY || null, yearly: env.LEMONSQUEEZY_CHECKOUT_URL_YEARLY || null };
  if (env.STRIPE_PAYMENT_LINK_MONTHLY || env.STRIPE_PAYMENT_LINK_YEARLY)
    return { provider: "stripe", monthly: env.STRIPE_PAYMENT_LINK_MONTHLY || null, yearly: env.STRIPE_PAYMENT_LINK_YEARLY || null };
  return { provider: null, monthly: null, yearly: null };
}

// Where customers find a lost key and cancel. Polar / Lemon Squeezy host these pages for us.
function manageInfo(env) {
  const cfg = checkoutConfig(env);
  if (cfg.provider === "polar") return { provider: "polar", url: env.POLAR_PORTAL_URL || null };
  if (cfg.provider === "lemonsqueezy") return { provider: "lemonsqueezy", url: "https://app.lemonsqueezy.com/my-orders" };
  if (cfg.provider === "stripe") return { provider: "stripe", url: env.STRIPE_PORTAL_URL || null };
  return { provider: null, url: null };
}
const contactOf = (env) => env.CONTACT_EMAIL || DEFAULT_CONTACT;

// ---------- Pro pass: a one-time purchase that unlocks Pro for a few days (no renewal) ----------
// Sold only when every piece is configured AND PASS_ENABLED=1, so the pass can be shipped dark and switched on later:
//   PASS_ENABLED=1, POLAR_CHECKOUT_URL_PASS (checkout link of the one-time product), POLAR_PASS_BENEFIT_ID (its own License Keys benefit,
//   with Expires = PASS_DAYS days), optional PASS_DAYS (default 3, 2..14) and PASS_PRICE_USD (display only, default "3").
// The expiry itself is enforced twice: Polar stops validating the key after its expires_at, and polarLicense() re-checks expires_at locally.
// A pass key must carry an expiry no further away than PASS_DAYS + 1 day, or it is refused, so a mis-set benefit can never become a long or lifetime key.
// The pass is recognised only when the Pro benefit id is configured too and differs from the pass benefit id (see passConfigured()).
const passDays = (env) => { const n = parseInt(env.PASS_DAYS || "3", 10); return Number.isFinite(n) ? Math.max(2, Math.min(14, n)) : 3; };
const passPrice = (env) => (/^\d{1,3}(\.\d{1,2})?$/.test(env.PASS_PRICE_USD || "") ? env.PASS_PRICE_USD : "3");
// True when a pass benefit id is set AND the Pro benefit id is set and different. Otherwise pass keys are not recognised at all (a pass benefit id
// equal to the Pro benefit id would turn Pro subscribers into pass holders; a missing Pro benefit id would let any org key count as Pro).
const warnedPass = new Set();
function passConfigured(env) {
  if (!env.POLAR_PASS_BENEFIT_ID) return false;
  const ok = !!env.POLAR_BENEFIT_ID && env.POLAR_BENEFIT_ID !== env.POLAR_PASS_BENEFIT_ID;
  if (!ok) {
    const why = !env.POLAR_BENEFIT_ID ? "POLAR_BENEFIT_ID is not set" : "POLAR_BENEFIT_ID equals POLAR_PASS_BENEFIT_ID";
    if (!warnedPass.has(why)) { warnedPass.add(why); console.warn("PixelSnap: Pro pass disabled: " + why + " (set the Pro subscription's License Keys benefit id, different from the pass benefit id)"); }
  }
  return ok;
}
function passConfig(env) {
  if (env.PASS_ENABLED !== "1" || !env.POLAR_CHECKOUT_URL_PASS || !env.POLAR_PASS_BENEFIT_ID) return null;
  if (checkoutConfig(env).provider !== "polar" || !env.POLAR_ORGANIZATION_ID) return null;
  if (!passConfigured(env)) return null;
  return { url: env.POLAR_CHECKOUT_URL_PASS, days: passDays(env), price: passPrice(env) };
}
const passExpiryOk = (env, exp) => { const t = Date.parse(exp || ""); return Number.isFinite(t) && t - Date.now() <= passDays(env) * 864e5 + 864e5; };

// ---------- license / plan ----------
const PS_KEY = /^PS-[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/;
async function psLicense(env, key) {
  const row = await env.DB.prepare("SELECT key, plan, status, expires_at FROM licenses WHERE key = ?").bind(key).first();
  if (!row || row.status !== "active") return null;
  if (row.expires_at && Date.parse(row.expires_at) < Date.now()) return null;
  return { plan: row.plan === "pass" ? "pro" : row.plan, expires_at: row.expires_at, provider: "pixelsnap", kind: row.plan === "pass" ? "pass" : "pro" };
}
// Polar license keys (benefit "License Keys" on the Pro product). Polar revokes the key when the
// subscription ends, so validating it is enough; results are cached in D1 for 6 hours.
const POLAR_FRESH_MS = 6 * 3600e3, POLAR_PASS_FRESH_MS = 3600e3, POLAR_GRACE_MS = 3 * 864e5; // pass keys are re-checked hourly (a refund should bite quickly)
async function polarLicense(env, key) {
  if (!env.POLAR_ORGANIZATION_ID) return null;
  const h = await sha256("polar|" + key);
  const row = await env.DB.prepare("SELECT status, expires_at, checked_at, provider FROM ext_licenses WHERE key_hash = ?").bind(h).first();
  const ok = (r, kind) => {
    if (!r || r.status !== "granted") return null;
    if (r.expires_at && Date.parse(r.expires_at) < Date.now()) return null;
    const k = kind || (r.provider === "polar-pass" ? "pass" : "pro");
    if (k === "pass" && (!passConfigured(env) || !passExpiryOk(env, r.expires_at))) return null; // cached pass rows follow the same rules
    if (k === "pro" && env.POLAR_PASS_BENEFIT_ID && !env.POLAR_BENEFIT_ID) return null; // pass configured without the Pro benefit id: do not trust cached "any org key"
    return { plan: "pro", expires_at: r.expires_at || null, provider: "polar", kind: k };
  };
  if (row && Date.now() - Date.parse(row.checked_at) < (row.provider === "polar-pass" ? POLAR_PASS_FRESH_MS : POLAR_FRESH_MS)) return ok(row);
  let status = "invalid", exp = null, isPass = false;
  try {
    const body = { key, organization_id: env.POLAR_ORGANIZATION_ID };
    // no benefit filter is sent: the benefit of the returned key is checked below (Pro benefit, or pass benefit)
    const r = await fetch((env.POLAR_API_BASE || "https://api.polar.sh") + "/v1/customer-portal/license-keys/validate", {
      method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body) });
    if (r.status === 200) {
      const j = await r.json();
      const passOn = passConfigured(env);
      isPass = passOn && j.benefit_id === env.POLAR_PASS_BENEFIT_ID;
      // with a pass benefit configured, non-pass keys must come from the Pro benefit (never "any key of the org")
      const proOk = env.POLAR_PASS_BENEFIT_ID ? (!!env.POLAR_BENEFIT_ID && j.benefit_id === env.POLAR_BENEFIT_ID) : (!env.POLAR_BENEFIT_ID || j.benefit_id === env.POLAR_BENEFIT_ID);
      if (j.organization_id === env.POLAR_ORGANIZATION_ID && (isPass || proOk)) {
        status = j.status || "invalid"; exp = j.expires_at || null;
        if (isPass && !passExpiryOk(env, exp)) status = "invalid"; // fail closed: a pass key must carry a short expiry
      }
    } else if (r.status >= 500 || r.status === 429) throw new Error("polar " + r.status);
  } catch (e) {
    // Polar unreachable: keep a recently confirmed key working for up to 3 days
    return row && Date.now() - Date.parse(row.checked_at) < POLAR_GRACE_MS ? ok(row) : null;
  }
  if (status === "granted" || row)
    await env.DB.prepare("INSERT INTO ext_licenses (key_hash, provider, status, expires_at, checked_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key_hash) DO UPDATE SET provider = excluded.provider, status = excluded.status, expires_at = excluded.expires_at, checked_at = excluded.checked_at")
      .bind(h, isPass ? "polar-pass" : "polar", status, exp, new Date().toISOString()).run();
  return ok({ status, expires_at: exp }, isPass ? "pass" : "pro");
}
// Light anti-sharing: a key seen on too many browsers in one day stops working for new browsers that day.
async function deviceAllowed(env, key, device) {
  if (!device) return true;
  const kh = await sha256("lic|" + key), dh = await sha256((env.HASH_SALT || "pixelsnap") + "|ldev|" + device);
  const day = today();
  const seen = await env.DB.prepare("SELECT 1 AS x FROM license_devices WHERE key_hash = ? AND day = ? AND device_hash = ?").bind(kh, day, dh).first();
  if (seen) return true;
  const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM license_devices WHERE key_hash = ? AND day = ?").bind(kh, day).first();
  if (n && n.n >= DEVICES_PER_KEY_PER_DAY) return false;
  await env.DB.prepare("INSERT OR IGNORE INTO license_devices (key_hash, day, device_hash) VALUES (?, ?, ?)").bind(kh, day, dh).run();
  return true;
}
async function getLicense(env, key, device) {
  key = String(key || "").trim();
  if (!key || key.length > 100) return null;
  let lic = null;
  if (PS_KEY.test(key.toUpperCase())) lic = await psLicense(env, key.toUpperCase());
  else if (/^[A-Za-z0-9-]{8,100}$/.test(key)) lic = await polarLicense(env, key);
  if (!lic) return null;
  if (!(await deviceAllowed(env, key.toUpperCase(), device))) return { ...lic, shared: true };
  return lic;
}
const validDevice = (req) => { const d = req.headers.get("x-device") || ""; return /^[0-9a-f-]{36}$/.test(d) ? d : null; };
// Free quota: FREE_DAILY_EXPORTS per device id (localStorage) per day, plus a higher per-IP ceiling.
// Requests without a device id (scripts) get the strict per-device limit on their IP.
async function subjectsFor(req, env) {
  let ip = req.headers.get("cf-connecting-ip") || "0.0.0.0";
  if (ip.includes(":")) ip = ip.split(":").slice(0, 4).join(":") + "::/64"; // IPv6 privacy addresses rotate inside a /64
  const salt = env.HASH_SALT || "pixelsnap", dev = validDevice(req);
  const subs = [{ s: await sha256(salt + "|ip|" + ip + "|" + today()), limit: dev ? IP_DAILY_CEILING : FREE_DAILY_EXPORTS, kind: "ip" }];
  if (dev) subs.push({ s: await sha256(salt + "|dev|" + dev + "|" + today()), limit: FREE_DAILY_EXPORTS, kind: "device" });
  return subs;
}
// remaining = the tightest of all subjects
async function remainingFor(env, subs) {
  let rem = Infinity;
  for (const x of subs) {
    const r = await env.DB.prepare("SELECT count FROM usage WHERE subject = ? AND day = ?").bind(x.s, today()).first();
    rem = Math.min(rem, x.limit - (r ? r.count : 0));
  }
  return Math.max(0, Math.min(rem, FREE_DAILY_EXPORTS));
}

const PRO_LIMITS = { maxWidth: 256, maxScale: 16 };
// The free width limit applies to the OUTPUT WIDTH only (that is what every page says). maxHeight is a hard safety cap: a 1:8 portrait at 64 px wide still passes.
const FORMATS = ["png", "svg", "indexed", "palette", "stitch", "bead", "csv"]; // PNG is free; every other export format is Pro (files are built in the browser, the server decides who may export)
const FREE_LIMITS = { maxWidth: 64, maxScale: 4, maxHeight: 512 };
const FREE_PALETTES = ["auto8", "pico8", "gameboy"];
const sharedErr = () => json({ error: "license_shared", message: "This license key was used on too many browsers today." }, 403);

async function apiStatus(req, env) {
  const lic = await getLicense(env, req.headers.get("x-license"), validDevice(req));
  const cfg = checkoutConfig(env), manage = manageInfo(env);
  const pass = passConfig(env);
  const common = { checkout: !!cfg.provider, provider: cfg.provider, manage: manage.url, contact: contactOf(env) };
  if (lic && !lic.shared) return json({ plan: "pro", kind: lic.kind || "pro", expires_at: lic.expires_at, limits: PRO_LIMITS, remaining: null, ...common });
  const remaining = await remainingFor(env, await subjectsFor(req, env));
  return json({ plan: "free", shared: !!(lic && lic.shared), limits: { ...FREE_LIMITS, dailyExports: FREE_DAILY_EXPORTS, palettes: FREE_PALETTES }, remaining, resetAt: nextResetIso(), ...(pass ? { pass_offer: { days: pass.days, price_usd: pass.price } } : {}), ...common });
}

async function apiExport(req, env) {
  let body; try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const width = Number(body.width) || 0, height = Number(body.height) || 0, scale = Number(body.scale) || 1, kind = String(body.kind || "single");
  const palette = String(body.palette || "auto8"), dither = String(body.dither || "none"), format = String(body.format || "png");
  if (!FORMATS.includes(format)) return json({ error: "bad_format" }, 400);
  const frames = Math.max(1, Math.min(256, Number(body.frames) || 1));
  const lic = await getLicense(env, req.headers.get("x-license"), validDevice(req));
  if (lic && lic.shared) return sharedErr();
  if (lic) return json({ ok: true, plan: "pro", remaining: null, format });
  const pro = [];
  if (width > FREE_LIMITS.maxWidth) pro.push("width");
  if (height > FREE_LIMITS.maxHeight) pro.push("height");
  if (scale > FREE_LIMITS.maxScale) pro.push("scale");
  if (kind !== "single" || frames > 1) pro.push("spritesheet");
  if (!FREE_PALETTES.includes(palette)) pro.push("palette");
  if (dither === "floyd") pro.push("dither");
  if (format !== "png") pro.push("format");
  // AI grid fix is free up to 64 px output (free competitors offer it; it is the hook, not the paywall)
  if (pro.length) {
    const why = [];
    if (pro.includes("width")) why.push("output width over " + FREE_LIMITS.maxWidth + " px (yours: " + width + " px)");
    if (pro.includes("height")) why.push("free exports are limited to " + FREE_LIMITS.maxHeight + " px tall (this one is " + height + " px tall)");
    if (pro.includes("scale")) why.push("free upscale goes up to x" + FREE_LIMITS.maxScale);
    if (pro.includes("spritesheet")) why.push("sprite sheet batches are Pro");
    if (pro.includes("palette")) why.push("this palette is Pro");
    if (pro.includes("dither")) why.push("Floyd-Steinberg dithering is Pro");
    if (pro.includes("format")) why.push("export formats other than PNG are Pro (" + format + ")");
    return json({ error: "pro_required", features: pro, message: "Pro needed: " + why.join("; ") + "." }, 402);
  }
  const subs = await subjectsFor(req, env);
  const limitErr = () => json({ error: "daily_limit", remaining: 0, limit: FREE_DAILY_EXPORTS, resetAt: nextResetIso() }, 429);
  if ((await remainingFor(env, subs)) <= 0) return limitErr();
  for (const x of subs) {
    // guarded upsert-increment: never goes above the subject's limit
    const res = await env.DB.prepare(
      "INSERT INTO usage (subject, day, count) VALUES (?1, ?2, 1) ON CONFLICT(subject, day) DO UPDATE SET count = count + 1 WHERE count < ?3 RETURNING count"
    ).bind(x.s, today(), x.limit).first();
    if (!res) return limitErr();
  }
  return json({ ok: true, plan: "free", remaining: await remainingFor(env, subs), resetAt: nextResetIso() });
}

async function apiActivate(req, env) {
  let body; try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const key = String(body.key || "").trim();
  const lic = await getLicense(env, key, validDevice(req));
  if (lic && lic.shared) return sharedErr();
  if (!lic) return json({ ok: false, error: "invalid_or_expired" }, 404);
  return json({ ok: true, plan: lic.plan, kind: lic.kind || "pro", expires_at: lic.expires_at, provider: lic.provider });
}

async function apiCheckout(url, env) {
  const cfg = checkoutConfig(env);
  if (url.searchParams.get("plan") === "pass") {
    const pass = passConfig(env);
    if (!pass) return json({ comingSoon: true, message: "The Pro pass is not available" }, 503);
    return json({ provider: "polar", url: pass.url, kind: "pass" });
  }
  const plan = url.searchParams.get("plan") === "yearly" ? "yearly" : "monthly";
  const target = cfg[plan];
  if (!cfg.provider || !target) return json({ comingSoon: true, message: "Checkout is coming soon / 付款功能即將開放" }, 503);
  if (cfg.provider === "polar") return json({ provider: "polar", url: target }); // Polar e-mails the license key and shows it in its customer portal
  const claim = crypto.randomUUID();
  const u = new URL(target);
  if (cfg.provider === "lemonsqueezy") u.searchParams.set("checkout[custom][claim]", claim);
  else u.searchParams.set("client_reference_id", claim);
  return json({ provider: cfg.provider, url: u.toString(), claim });
}

async function apiClaim(url, env) {
  const claim = url.searchParams.get("claim") || "";
  if (!/^[0-9a-f-]{36}$/.test(claim)) return json({ error: "bad_claim" }, 400);
  const row = await env.DB.prepare("SELECT key, plan, expires_at FROM licenses WHERE claim = ? AND status = 'active'").bind(claim).first();
  if (!row) return json({ pending: true }, 404);
  return json({ key: row.key, plan: row.plan === "pass" ? "pro" : row.plan, kind: row.plan === "pass" ? "pass" : "pro", expires_at: row.expires_at });
}

async function seenEvent(env, id) {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO webhook_events (id, received_at) VALUES (?, ?)").bind(id, new Date().toISOString()).run();
  return r.meta.changes === 0;
}
async function grant(env, { provider, externalId, email, claim, plan, expiresAt }) {
  const existing = await env.DB.prepare("SELECT key FROM licenses WHERE provider = ? AND external_id = ?").bind(provider, externalId).first();
  if (existing) {
    // a lifetime row (expires_at NULL) never gets an expiry from a later event for the same order/subscription
    await env.DB.prepare("UPDATE licenses SET status='active', expires_at = CASE WHEN expires_at IS NULL THEN NULL ELSE ? END WHERE key=?").bind(expiresAt, existing.key).run();
    return existing.key;
  }
  const key = newKey();
  await env.DB.prepare("INSERT INTO licenses (key, plan, status, email, provider, external_id, claim, expires_at, created_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .bind(key, plan, "active", email || null, provider, externalId, claim || null, expiresAt, new Date().toISOString()).run();
  return key;
}
async function revoke(env, provider, externalId) {
  await env.DB.prepare("UPDATE licenses SET status='expired' WHERE provider=? AND external_id=?").bind(provider, externalId).run();
}

// Lemon Squeezy: X-Signature = hex HMAC-SHA256(raw body, signing secret)
async function webhookLemon(req, env) {
  if (!env.LEMONSQUEEZY_WEBHOOK_SECRET) return json({ error: "not_configured" }, 503);
  const raw = await req.text();
  const sig = req.headers.get("x-signature") || "";
  if (!safeEqual(await hmacHex(env.LEMONSQUEEZY_WEBHOOK_SECRET, raw), sig)) return json({ error: "bad_signature" }, 401);
  const evt = JSON.parse(raw);
  const name = evt.meta?.event_name, data = evt.data || {}, a = data.attributes || {};
  if (await seenEvent(env, "ls:" + name + ":" + data.id + ":" + (a.updated_at || ""))) return json({ ok: true, duplicate: true });
  const claim = evt.meta?.custom_data?.claim;
  if (name === "subscription_created" || name === "subscription_updated" || name === "subscription_resumed") {
    const active = ["active", "on_trial", "past_due", "cancelled"].includes(a.status); // cancelled = still active until ends_at
    const expiresAt = a.ends_at || a.renews_at || null;
    if (active) await grant(env, { provider: "lemonsqueezy", externalId: "sub_" + data.id, email: a.user_email, claim, plan: "pro", expiresAt });
    else await revoke(env, "lemonsqueezy", "sub_" + data.id);
  } else if (name === "subscription_expired") {
    await revoke(env, "lemonsqueezy", "sub_" + data.id);
  } else if (name === "order_created" && a.status === "paid" && !a.first_order_item?.subscription_id) {
    // one-time purchase = lifetime
    await grant(env, { provider: "lemonsqueezy", externalId: "order_" + data.id, email: a.user_email, claim, plan: "pro", expiresAt: null });
  } else if (name === "order_refunded") {
    await revoke(env, "lemonsqueezy", "order_" + data.id);
  }
  return json({ ok: true });
}

// Stripe: Stripe-Signature: t=..., v1=hex HMAC-SHA256(t + "." + body, whsec)
async function webhookStripe(req, env) {
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: "not_configured" }, 503);
  const raw = await req.text();
  const parts = Object.fromEntries((req.headers.get("stripe-signature") || "").split(",").map((p) => p.split("=")));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return json({ error: "stale" }, 401);
  if (!safeEqual(await hmacHex(env.STRIPE_WEBHOOK_SECRET, parts.t + "." + raw), parts.v1 || "")) return json({ error: "bad_signature" }, 401);
  const evt = JSON.parse(raw);
  if (await seenEvent(env, "st:" + evt.id)) return json({ ok: true, duplicate: true });
  const o = evt.data?.object || {};
  if (evt.type === "checkout.session.completed" && o.payment_status === "paid") {
    const ext = o.subscription ? "sub_" + o.subscription : "cs_" + o.id;
    // subscriptions: give 35 days, renewed by invoice.paid
    const exp = o.subscription ? new Date(Date.now() + 35 * 864e5).toISOString() : null; // one-time = lifetime
    await grant(env, { provider: "stripe", externalId: ext, email: o.customer_details?.email, claim: o.client_reference_id, plan: "pro", expiresAt: exp });
  } else if (evt.type === "invoice.paid" && o.subscription) {
    const end = o.lines?.data?.[0]?.period?.end;
    const exp = new Date(((end || Date.now() / 1000 + 35 * 86400) + 3 * 86400) * 1000).toISOString();
    await env.DB.prepare("UPDATE licenses SET status='active', expires_at=? WHERE provider='stripe' AND external_id=?").bind(exp, "sub_" + o.subscription).run();
  } else if (evt.type === "customer.subscription.deleted") {
    await revoke(env, "stripe", "sub_" + o.id);
  } else if (evt.type === "charge.refunded" && o.payment_intent) {
    // best effort: refunds of one-time purchases are handled manually (see README)
  }
  return json({ ok: true });
}

// The inline language-redirect script in <head> is allowed by its SHA-256 hash (computed once per isolate); everything else stays script-src 'self'.
let securityHeadersPromise;
function securityHeaders() {
  securityHeadersPromise = securityHeadersPromise || crypto.subtle.digest("SHA-256", new TextEncoder().encode(HEAD_JS)).then((buf) => {
    let bin = ""; for (const b of new Uint8Array(buf)) bin += String.fromCharCode(b);
    return {
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'sha256-" + btoa(bin) + "'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    };
  });
  return securityHeadersPromise;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, "") || "/";
    // /ja/ -> /ja: one canonical URL per page (the root stays "/")
    if (url.pathname !== "/" && url.pathname.endsWith("/") && !url.pathname.startsWith("/api/") && (req.method === "GET" || req.method === "HEAD")) return Response.redirect(url.origin + p + url.search, 301);
    const origin = "https://pixelsnap.indiepixeltools.com"; // custom domain is canonical (was env.SITE_URL)
    try {
      if (p.startsWith("/api/")) {
        if (p === "/api/status" && req.method === "GET") return apiStatus(req, env);
        if (p === "/api/export" && req.method === "POST") return apiExport(req, env);
        if (p === "/api/license/activate" && req.method === "POST") return apiActivate(req, env);
        if (p === "/api/license/claim" && req.method === "GET") return apiClaim(url, env);
        if (p === "/api/checkout" && req.method === "GET") return apiCheckout(url, env);
        if (p === "/api/webhooks/lemonsqueezy" && req.method === "POST") return webhookLemon(req, env);
        if (p === "/api/webhooks/stripe" && req.method === "POST") return webhookStripe(req, env);
        return json({ error: "not_found" }, 404);
      }
      if (p === "/static/app.js") return new Response(APP_JS, { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" } });
      const i18nJs = /^\/static\/i18n-([a-z]+)\.js$/.exec(p);
      if (i18nJs && TABLE_LANGS.includes(i18nJs[1])) return new Response(clientScript(i18nJs[1]), { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" } });
      // glyph outlines for the ja / zh labels of the Pro chart PDFs (read by app.js when a chart is exported)
      if (p === "/static/cjk-ja.json" || p === "/static/cjk-zh.json") return new Response(p === "/static/cjk-ja.json" ? CJK_JA : CJK_ZH, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=86400" } });
      // sample charts shown on the pricing page and the craft guides: made from a flower picture drawn in code (tools/make-samples.mjs)
      const sampleImg = /^\/static\/sample-(stitch|bead)\.png$/.exec(p);
      if (sampleImg) return new Response(Uint8Array.from(atob((sampleImg[1] === "stitch" ? SAMPLE_STITCH_B64 : SAMPLE_BEAD_B64).trim()), (c) => c.charCodeAt(0)), { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
      const samplePdf = /^\/samples\/(cross-stitch|bead)-chart-sample-(en|zh|ja|es|pt|de)\.pdf$/.exec(p);
      if (samplePdf) {
        const gz = Uint8Array.from(atob(SAMPLE_PDFS[(samplePdf[1] === "bead" ? "bead" : "stitch") + "-" + samplePdf[2]]), (c) => c.charCodeAt(0));
        return new Response(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), { headers: { "content-type": "application/pdf", "content-disposition": 'inline; filename="pixelsnap-' + samplePdf[1] + "-chart-sample-" + samplePdf[2] + '.pdf"', "cache-control": "public, max-age=86400", "x-robots-tag": "noindex" } });
      }
      if (p === "/static/style.css") return new Response(STYLE_CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=300" } });
      if (p === "/robots.txt") return new Response("User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " + origin + "/sitemap.xml\n", { headers: { "content-type": "text/plain" } });
      if (p === "/sitemap.xml") {
        const lm = "<lastmod>" + lastmod() + "</lastmod>";
        const urls = SITEMAP_ENTRIES.map(({ path, langs }) => langs.map((l) => "<url><loc>" + origin + localPath(l, path) + "</loc>" + lm +
          (langs.length > 1 ? langs.map((a) => '<xhtml:link rel="alternate" hreflang="' + BY[a].hreflang + '" href="' + origin + localPath(a, path) + '"/>').join("") +
            '<xhtml:link rel="alternate" hreflang="x-default" href="' + origin + localPath("en", path) + '"/>' : "") + "</url>").join("")).join("");
        const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + urls + "</urlset>";
        return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      }
      if (p === "/og.png") {
        const bin = Uint8Array.from(atob(OG_PNG_B64.trim()), (c) => c.charCodeAt(0));
        return new Response(bin, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
      }
      if (p === "/" + INDEXNOW_KEY + ".txt") return new Response(INDEXNOW_KEY, { headers: { "content-type": "text/plain; charset=utf-8" } });
      if (p === "/favicon.svg" || p === "/favicon.ico") return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#1d1b2e"/><rect x="1" y="1" width="3" height="3" fill="#ff5d8f"/><rect x="4" y="4" width="3" height="3" fill="#43d9ad"/><rect x="4" y="1" width="3" height="3" fill="#ffd166"/></svg>', { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
      const { lang, page } = splitLocale(p);
      const opts = { origin, lang, checkout: checkoutConfig(env), manage: manageInfo(env), contact: contactOf(env), freeDaily: FREE_DAILY_EXPORTS, pass: passConfig(env),
        passSuccess: page === "/success" && url.searchParams.get("pass") === "1" && passConfigured(env) ? passDays(env) : 0 }; // the note stays available to buyers even if the sale is switched off later
      const html = renderPage(page, opts);
      if (!html) return new Response(renderPage("/404", opts), { status: 404, headers: { "content-type": "text/html; charset=utf-8", ...(await securityHeaders()) } });
      return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=120", ...(await securityHeaders()) } });
    } catch (e) {
      return json({ error: "server_error" }, 500);
    }
  },
};
