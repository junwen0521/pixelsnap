// PixelSnap — Cloudflare Worker (pages + API). (c) 2026 張俊文, MIT License.
import APP_JS from "./static/app.js.txt";
import STYLE_CSS from "./static/style.css.txt";
import { renderPage } from "./pages.js";

const FREE_DAILY_EXPORTS = 5;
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

// ---------- payment provider config (all optional; empty = "即將開放") ----------
function checkoutConfig(env) {
  if (env.LEMONSQUEEZY_CHECKOUT_URL_MONTHLY || env.LEMONSQUEEZY_CHECKOUT_URL_YEARLY)
    return { provider: "lemonsqueezy", monthly: env.LEMONSQUEEZY_CHECKOUT_URL_MONTHLY || null, yearly: env.LEMONSQUEEZY_CHECKOUT_URL_YEARLY || null };
  if (env.STRIPE_PAYMENT_LINK_MONTHLY || env.STRIPE_PAYMENT_LINK_YEARLY)
    return { provider: "stripe", monthly: env.STRIPE_PAYMENT_LINK_MONTHLY || null, yearly: env.STRIPE_PAYMENT_LINK_YEARLY || null };
  return { provider: null, monthly: null, yearly: null };
}

// ---------- license / plan ----------
async function getLicense(env, key) {
  if (!key || !/^PS-[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/.test(key)) return null;
  const row = await env.DB.prepare("SELECT key, plan, status, expires_at FROM licenses WHERE key = ?").bind(key).first();
  if (!row || row.status !== "active") return null;
  if (row.expires_at && Date.parse(row.expires_at) < Date.now()) return null;
  return row;
}
// Free quota is tracked per (hashed IP, day) AND per (hashed device id, day); hitting either limit blocks.
async function subjectsFor(req, env) {
  let ip = req.headers.get("cf-connecting-ip") || "0.0.0.0";
  if (ip.includes(":")) ip = ip.split(":").slice(0, 4).join(":") + "::/64"; // IPv6 privacy addresses rotate inside a /64
  const salt = env.HASH_SALT || "pixelsnap";
  const subs = [await sha256(salt + "|ip|" + ip + "|" + today())];
  const dev = req.headers.get("x-device") || "";
  if (/^[0-9a-f-]{36}$/.test(dev)) subs.push(await sha256(salt + "|dev|" + dev + "|" + today()));
  return subs;
}
async function usedCount(env, subs) {
  let max = 0;
  for (const s of subs) {
    const r = await env.DB.prepare("SELECT count FROM usage WHERE subject = ? AND day = ?").bind(s, today()).first();
    if (r && r.count > max) max = r.count;
  }
  return max;
}

const PRO_LIMITS = { maxWidth: 256, maxScale: 16 };
const FREE_LIMITS = { maxWidth: 64, maxScale: 4 };
const FREE_PALETTES = ["auto8", "pico8", "gameboy"];

async function apiStatus(req, env) {
  const lic = await getLicense(env, req.headers.get("x-license"));
  const cfg = checkoutConfig(env);
  if (lic) return json({ plan: "pro", expires_at: lic.expires_at, limits: PRO_LIMITS, remaining: null, checkout: !!cfg.provider });
  const used = await usedCount(env, await subjectsFor(req, env));
  return json({ plan: "free", limits: { ...FREE_LIMITS, dailyExports: FREE_DAILY_EXPORTS, palettes: FREE_PALETTES }, remaining: Math.max(0, FREE_DAILY_EXPORTS - used), checkout: !!cfg.provider });
}

async function apiExport(req, env) {
  let body; try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const width = Number(body.width) || 0, scale = Number(body.scale) || 1, kind = String(body.kind || "single");
  const palette = String(body.palette || "auto8"), dither = String(body.dither || "none"), gridfix = !!body.gridfix;
  const frames = Math.max(1, Math.min(256, Number(body.frames) || 1));
  const lic = await getLicense(env, req.headers.get("x-license"));
  if (lic) return json({ ok: true, plan: "pro", remaining: null });
  const pro = [];
  if (width > FREE_LIMITS.maxWidth) pro.push("width");
  if (scale > FREE_LIMITS.maxScale) pro.push("scale");
  if (kind !== "single" || frames > 1) pro.push("spritesheet");
  if (!FREE_PALETTES.includes(palette)) pro.push("palette");
  if (dither === "floyd") pro.push("dither");
  if (gridfix) pro.push("gridfix");
  if (pro.length) return json({ error: "pro_required", features: pro }, 402);
  const subs = await subjectsFor(req, env);
  if ((await usedCount(env, subs)) >= FREE_DAILY_EXPORTS) return json({ error: "daily_limit", remaining: 0, limit: FREE_DAILY_EXPORTS }, 429);
  let max = 0;
  for (const s of subs) {
    // guarded upsert-increment: never goes above the limit
    const res = await env.DB.prepare(
      "INSERT INTO usage (subject, day, count) VALUES (?1, ?2, 1) ON CONFLICT(subject, day) DO UPDATE SET count = count + 1 WHERE count < ?3 RETURNING count"
    ).bind(s, today(), FREE_DAILY_EXPORTS).first();
    if (!res) return json({ error: "daily_limit", remaining: 0, limit: FREE_DAILY_EXPORTS }, 429);
    if (res.count > max) max = res.count;
  }
  return json({ ok: true, plan: "free", remaining: Math.max(0, FREE_DAILY_EXPORTS - max) });
}

async function apiActivate(req, env) {
  let body; try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const key = String(body.key || "").trim().toUpperCase();
  const lic = await getLicense(env, key);
  if (!lic) return json({ ok: false, error: "invalid_or_expired" }, 404);
  return json({ ok: true, plan: lic.plan, expires_at: lic.expires_at });
}

async function apiCheckout(url, env) {
  const cfg = checkoutConfig(env);
  const plan = url.searchParams.get("plan") === "yearly" ? "yearly" : "monthly";
  const target = cfg[plan];
  if (!cfg.provider || !target) return json({ comingSoon: true, message: "付款功能即將開放" }, 503);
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
  return json({ key: row.key, plan: row.plan, expires_at: row.expires_at });
}

async function seenEvent(env, id) {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO webhook_events (id, received_at) VALUES (?, ?)").bind(id, new Date().toISOString()).run();
  return r.meta.changes === 0;
}
async function grant(env, { provider, externalId, email, claim, plan, expiresAt }) {
  const existing = await env.DB.prepare("SELECT key FROM licenses WHERE provider = ? AND external_id = ?").bind(provider, externalId).first();
  if (existing) {
    await env.DB.prepare("UPDATE licenses SET status='active', expires_at=? WHERE key=?").bind(expiresAt, existing.key).run();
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
    const exp = o.subscription ? new Date(Date.now() + 35 * 864e5).toISOString() : null;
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

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "content-security-policy": "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, "") || "/";
    const origin = env.SITE_URL || url.origin;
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
      if (p === "/static/style.css") return new Response(STYLE_CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=300" } });
      if (p === "/robots.txt") return new Response("User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " + origin + "/sitemap.xml\n", { headers: { "content-type": "text/plain" } });
      if (p === "/sitemap.xml") {
        const paths = ["/", "/app", "/pricing", "/ai-pixel-art-fix", "/privacy", "/terms"];
        const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + paths.map((x) => "<url><loc>" + origin + x + "</loc></url>").join("") + "</urlset>";
        return new Response(xml, { headers: { "content-type": "application/xml" } });
      }
      if (p === "/favicon.svg" || p === "/favicon.ico") return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#1d1b2e"/><rect x="1" y="1" width="3" height="3" fill="#ff5d8f"/><rect x="4" y="4" width="3" height="3" fill="#43d9ad"/><rect x="4" y="1" width="3" height="3" fill="#ffd166"/></svg>', { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
      const html = renderPage(p, { origin, checkout: checkoutConfig(env), freeDaily: FREE_DAILY_EXPORTS });
      if (!html) return new Response(renderPage("/404", { origin }), { status: 404, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY_HEADERS } });
      return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=120", ...SECURITY_HEADERS } });
    } catch (e) {
      return json({ error: "server_error" }, 500);
    }
  },
};
