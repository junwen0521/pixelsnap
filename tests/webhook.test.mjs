import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
// Loads src/worker.js with text imports stubbed (see tests/load-worker.mjs)
import worker from "./load-worker.mjs";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../schema.sql", import.meta.url),"utf8"));
const DB = { prepare(sql){ let args=[]; const st={ bind(...a){args=a;return st;}, async first(){ const s=db.prepare(sql); return s.get(...args) ?? null; }, async run(){ const s=db.prepare(sql); const r=s.run(...args); return {meta:{changes:Number(r.changes)}}; } }; return st; } };
const env = { DB, HASH_SALT:"x", LEMONSQUEEZY_WEBHOOK_SECRET:"lssecret", STRIPE_WEBHOOK_SECRET:"whsec_test",
  LEMONSQUEEZY_CHECKOUT_URL_MONTHLY:"https://store.lemonsqueezy.com/buy/abc", LEMONSQUEEZY_CHECKOUT_URL_YEARLY:"https://store.lemonsqueezy.com/buy/def" };
const call = async (path, init={}, e=env) => { const r = await worker.fetch(new Request("https://t"+path, init), e); return [r.status, await r.text()]; };
let [s,b] = await call("/api/checkout?plan=yearly"); console.log("checkout", s, b);
const claim = JSON.parse(b).claim;
console.log("pricing buttons enabled:", (await call("/pricing"))[1].includes('class="btn buy"'));
const lsBody = JSON.stringify({ meta:{event_name:"subscription_created", custom_data:{claim}}, data:{id:"999", attributes:{status:"active", user_email:"a@b.c", renews_at:"2027-12-10T00:00:00Z", updated_at:"t1"}} });
console.log("ls bad sig", (await call("/api/webhooks/lemonsqueezy",{method:"POST",body:lsBody,headers:{"x-signature":"00"}}))[0]);
const sig = createHmac("sha256","lssecret").update(lsBody).digest("hex");
console.log("ls ok", (await call("/api/webhooks/lemonsqueezy",{method:"POST",body:lsBody,headers:{"x-signature":sig}})).join(" "));
console.log("ls dup", (await call("/api/webhooks/lemonsqueezy",{method:"POST",body:lsBody,headers:{"x-signature":sig}})).join(" "));
[s,b] = await call("/api/license/claim?claim="+claim); console.log("claim", s, b.replace(/PS-[A-Z0-9-]+/,"PS-<redacted>"));
const key = JSON.parse(b).key;
console.log("activate", (await call("/api/license/activate",{method:"POST",body:JSON.stringify({key})}))[1]);
const exp = JSON.stringify({ meta:{event_name:"subscription_expired"}, data:{id:"999", attributes:{status:"expired", updated_at:"t2"}} });
await call("/api/webhooks/lemonsqueezy",{method:"POST",body:exp,headers:{"x-signature":createHmac("sha256","lssecret").update(exp).digest("hex")}});
console.log("after expire", (await call("/api/license/activate",{method:"POST",body:JSON.stringify({key})}))[0]);
// stripe
const env2 = { DB, HASH_SALT:"x", STRIPE_WEBHOOK_SECRET:"whsec_test", STRIPE_PAYMENT_LINK_MONTHLY:"https://buy.stripe.com/test_x" };
[s,b] = await call("/api/checkout?plan=monthly",{},env2); console.log("stripe checkout", s, b);
const c2 = JSON.parse(b).claim;
const sb = JSON.stringify({ id:"evt_1", type:"checkout.session.completed", data:{object:{id:"cs_1", payment_status:"paid", subscription:"sub_1", client_reference_id:c2, customer_details:{email:"x@y.z"}}} });
const ts = Math.floor(Date.now()/1000);
const v1 = createHmac("sha256","whsec_test").update(ts+"."+sb).digest("hex");
console.log("stripe ok", (await call("/api/webhooks/stripe",{method:"POST",body:sb,headers:{"stripe-signature":"t="+ts+",v1="+v1}},env2)).join(" "));
console.log("stripe stale", (await call("/api/webhooks/stripe",{method:"POST",body:sb,headers:{"stripe-signature":"t="+(ts-1000)+",v1="+v1}},env2))[0]);
console.log("stripe claim", (await call("/api/license/claim?claim="+c2,{},env2))[0]);
