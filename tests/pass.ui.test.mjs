// Browser test of the Pro pass UI (headless Chrome): pricing layout, plan line, paywall link, ended pass message.
// Starts its own dev server with the pass switched on. node tests/pass.ui.test.mjs
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const PORT = Number(process.env.PASS_UI_PORT || 8812), BASE = "http://127.0.0.1:" + PORT, SHOTS = process.env.SHOTS || "";
const penv = { PASS_ENABLED: "1", POLAR_ORGANIZATION_ID: "11111111-2222-4333-8444-555555555555", POLAR_CHECKOUT_URL_MONTHLY: "https://buy.polar.sh/m", POLAR_CHECKOUT_URL_YEARLY: "https://buy.polar.sh/y", POLAR_CHECKOUT_URL_PASS: "https://buy.polar.sh/p", POLAR_PASS_BENEFIT_ID: "bbbbbbbb-0000-4000-8000-000000000002", POLAR_BENEFIT_ID: "aaaaaaaa-0000-4000-8000-000000000001" };
const srv = spawn(process.execPath, [new URL("./dev-server.mjs", import.meta.url).pathname, String(PORT)], { env: { ...process.env, PS_DEV_ENV: JSON.stringify(penv) }, stdio: ["ignore", "ignore", "inherit"] });
await new Promise((r) => setTimeout(r, 1500));
const png = join(mkdtempSync(join(tmpdir(), "pspass-")), "t.png");
execFileSync("python3", ["-c", "from PIL import Image; import random; random.seed(1); im=Image.new('RGB',(48,48)); im.putdata([(random.randrange(256),random.randrange(256),random.randrange(256)) for _ in range(48*48)]); im.save('" + png + "')"]);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--lang=en-US"] });
const errors = [];
async function open(path, { width = 1280, lang = "en-US", seed = null } = {}) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(path + ": " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/status of 40[239]/.test(m.text())) errors.push(path + ": " + m.text()); });
  await page.evaluateOnNewDocument((l) => { Object.defineProperty(navigator, "languages", { get: () => [l] }); Object.defineProperty(navigator, "language", { get: () => l }); }, lang);
  if (seed) await page.evaluateOnNewDocument((s) => { try { for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); } catch (e) {} }, seed);
  await page.setViewport(width < 700 ? { width, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width, height: 900 });
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  return { page, ctx };
}
try {
  // pricing: 4 cards, no overflow, pass button goes to Polar
  for (const [w, pre] of [[1280, ""], [390, ""], [390, "/ja"], [390, "/de"], [1280, "/zh-tw"]]) {
    const { page, ctx } = await open(pre + "/pricing", { width: w });
    assert.equal(await page.$$eval(".price", (c) => c.length), 4, "four plan cards");
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, "overflow on " + pre + "/pricing@" + w);
    assert.equal(await page.$eval('a[data-plan="pass"]', (a) => a.href), "https://buy.polar.sh/p");
    if (SHOTS) await page.screenshot({ path: SHOTS + "/pricing" + pre.replace("/", "_") + "_" + w + ".png", fullPage: true });
    await ctx.close();
  }
  // plan line: 2.5 days left -> "Pro pass (ends ...)", no Keep Pro; 20 h left -> Keep Pro link to pricing
  let { page, ctx } = await open("/app", { seed: { ps_license: "PS-PASS-LONG-AAAA-AAAA" } });
  let plan = await page.$eval("#plan", (e) => e.innerHTML);
  assert.match(plan, /Plan: <b>Pro pass<\/b> \(ends [^)]*, your time\)/); assert.doesNotMatch(plan, /Keep Pro/); await ctx.close();
  ({ page, ctx } = await open("/app", { seed: { ps_license: "PS-PASS-SOON-AAAA-AAAA" } }));
  plan = await page.$eval("#plan", (e) => e.innerHTML); assert.match(plan, /Keep Pro/); assert.equal(await page.$eval('#plan a[href="/pricing#monthly"]', (a) => a.textContent), "Keep Pro");
  assert.match(plan, /\(monthly plan; you get a new key\)/);
  await page.click('#plan a[href="/pricing#monthly"]'); await page.waitForSelector("#monthly"); assert.equal(new URL(page.url()).hash, "#monthly");
  assert.equal(await page.evaluate(() => localStorage.getItem("ps_pass_until") !== null), true, "end time remembered for the ended message");
  await ctx.close();
  ({ page, ctx } = await open("/zh-tw/app", { seed: { ps_license: "PS-PASS-SOON-AAAA-AAAA" } }));
  assert.match(await page.$eval("#plan", (e) => e.textContent), /Pro 通行證（.+結束，你的時區）/); await ctx.close();
  ({ page, ctx } = await open("/ja/app", { lang: "ja-JP", seed: { ps_license: "PS-PASS-LONG-AAAA-AAAA" } }));
  assert.match(await page.$eval("#plan", (e) => e.textContent), /Proパス（.+に終了、お使いの時間帯）/); await ctx.close();
  // free user: plan line offers the pass; a Pro-format export attempt shows Upgrade + pass link
  ({ page, ctx } = await open("/app"));
  assert.equal(await page.$eval('#plan a[href="/pricing#pass"]', (a) => a.textContent), "or a 3-day pass, US$3");
  await (await page.$("#file")).uploadFile(png); await page.waitForFunction(() => !document.getElementById("export").disabled);
  await page.select("#format", "svg"); await page.click("#export"); await page.waitForSelector("#msg a");
  assert.equal(await page.$eval('#msg a[href="/pricing#pass"]', (a) => a.textContent), "or a 3-day pass, US$3");
  assert.equal(await page.$eval('#msg a[href="/pricing"]', (a) => a.textContent), "Upgrade"); await ctx.close();
  ({ page, ctx } = await open("/de/app", { lang: "de-DE" }));
  assert.equal(await page.$eval('#plan a[href="/de/pricing#pass"]', (a) => a.textContent), "oder ein 3-Tage-Pass für US$3"); await ctx.close();
  // Polar success URL ...?pass=1 (plus checkout_id) survives the language redirect and shows the pass note in the visitor's language
  ({ page, ctx } = await open("/success?pass=1&checkout_id=abc", { lang: "ja-JP" }));
  assert.match(page.url(), /\/ja\/success\?pass=1&checkout_id=abc$/); assert.match(await page.$eval("#passNote", (e) => e.textContent), /Proパス/); await ctx.close();
  // ended pass: told once, then the generic message
  ({ page, ctx } = await open("/app", { seed: { ps_license: "PS-PASS-ENDD-AAAA-AAAA", ps_pass_until: new Date(Date.now() - 3600e3).toISOString() } }));
  assert.match(await page.$eval("#msg", (e) => e.textContent), /Your Pro pass has ended/); assert.match(await page.$eval("#plan", (e) => e.textContent), /Plan: Free/);
  await page.reload({ waitUntil: "networkidle0" }); assert.doesNotMatch(await page.$eval("#msg", (e) => e.textContent), /pass has ended/, "told once");
  await ctx.close();
  assert.deepEqual(errors, [], "no JS errors: " + errors.join("; "));
  console.log("ok   pass UI: 4 plan cards (no overflow desktop/mobile, en/ja/de/zh), plan line with end time + Keep Pro, paywall + plan pass links localized, ended-pass message once");
} finally { await browser.close(); srv.kill(); }
