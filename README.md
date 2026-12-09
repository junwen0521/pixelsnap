# PixelSnap

圖片轉像素圖、AI 像素圖網格修復、精靈圖批次轉換的網頁工具，跑在 Cloudflare Workers 免費方案＋D1。
線上版：https://pixelsnap.wuyoung877.workers.dev

- 影像處理全部在瀏覽器（`src/static/app.js.txt`），伺服器只負責頁面、用量計數、授權碼與金流 webhook（`src/worker.js`）。
- 沒有使用任何第三方程式碼；調色盤色值為公開色票（PICO-8、Game Boy、CGA、NES、Endesga 32）。

## 方案

| | 免費 | Pro |
|---|---|---|
| 每日匯出 | 5 次（依 IP 雜湊＋裝置 ID，UTC 換日） | 無限 |
| 輸出寬度 / 放大 | 64 px / ×4 | 256 px / ×16 |
| 調色盤 | 自動 8 色、PICO-8、Game Boy | 全部＋自訂 HEX＋自動 2–64 色＋不限色 |
| 抖色 | 無、Bayer | ＋Floyd–Steinberg |
| AI 網格修復、精靈圖批次＋JSON | 可預覽 | 可匯出 |

限制在 `/api/export` 由伺服器判斷（402 = 需要 Pro，429 = 今日次數用完）。

## 部署

```bash
npm i -g wrangler        # 或用 npx wrangler
wrangler login
wrangler d1 create pixelsnap-db            # 已建立過就略過，把 id 填進 wrangler.toml
wrangler d1 execute pixelsnap-db --remote --file=schema.sql
wrangler secret put HASH_SALT              # 任意長隨機字串
wrangler deploy
```

## 金流設定（金鑰填在哪裡）

全部是 Worker 的 **secret**（`wrangler secret put NAME`，或 Cloudflare 後台 → Workers → pixelsnap → Settings → Variables and Secrets）。
**沒有填 = 定價頁按鈕顯示「即將開放」，`/api/checkout` 回 503**，不會出現假的付款連結。Lemon Squeezy 有填就優先用它。

### Lemon Squeezy（建議，代收全球營業稅，台灣個人可申請）
1. 建立 Store，新增產品「PixelSnap Pro」，兩個 subscription variant：月繳 US$4、年繳 US$29。
2. 每個 variant 的分享連結（`https://<store>.lemonsqueezy.com/buy/<id>`）填入：
   - `LEMONSQUEEZY_CHECKOUT_URL_MONTHLY`
   - `LEMONSQUEEZY_CHECKOUT_URL_YEARLY`
3. 產品設定的 "Redirect after purchase" 填 `https://pixelsnap.wuyoung877.workers.dev/success`。
4. Settings → Webhooks：URL `https://pixelsnap.wuyoung877.workers.dev/api/webhooks/lemonsqueezy`，勾選 `order_created, order_refunded, subscription_created, subscription_updated, subscription_resumed, subscription_expired`，自訂一組 Signing secret 並填入 `LEMONSQUEEZY_WEBHOOK_SECRET`。

### Stripe（替代方案）
1. 建立月繳、年繳兩個 Payment Link，成功後導向 `https://pixelsnap.wuyoung877.workers.dev/success`。
2. 連結填入 `STRIPE_PAYMENT_LINK_MONTHLY`、`STRIPE_PAYMENT_LINK_YEARLY`。
3. Webhook endpoint：`/api/webhooks/stripe`，事件 `checkout.session.completed, invoice.paid, customer.subscription.deleted`，把 `whsec_...` 填入 `STRIPE_WEBHOOK_SECRET`。
（Stripe 目前不開放台灣商家帳號，需海外實體才能用。）

### 授權碼流程
定價頁 → `/api/checkout` 產生一次性 claim id（存在瀏覽器）並附在結帳連結（LS: `checkout[custom][claim]`，Stripe: `client_reference_id`）→ 金流 webhook（驗 HMAC 簽章、去重）在 D1 建立 `PS-XXXX-XXXX-XXXX-XXXX` 授權碼 → `/success` 頁輪詢 `/api/license/claim` 顯示並自動啟用。訂閱到期／退款時 webhook 會把授權碼設為 expired。

### 手動發授權碼 / 停用
```bash
wrangler d1 execute pixelsnap-db --remote --command "INSERT INTO licenses (key,plan,status,provider,external_id,expires_at,created_at) VALUES ('PS-AAAA-BBBB-CCCC-DDDD','pro','active','manual','m-1',NULL,datetime('now'))"
wrangler d1 execute pixelsnap-db --remote --command "UPDATE licenses SET status='expired' WHERE key='PS-AAAA-BBBB-CCCC-DDDD'"
```

## 測試
```bash
node tests/core.test.js 10.6 3 20     # AI 網格偵測：像素格 10.6px、偏移 3、20 格寬
node tests/webhook.test.mjs           # 用 node:sqlite 模擬 D1，測 LS/Stripe webhook、簽章、去重、claim、到期
```

## API
- `GET /api/status`（header `x-license`、`x-device`）
- `POST /api/export` `{width, scale, palette, dither, gridfix, kind, frames}`
- `POST /api/license/activate` `{key}`
- `GET /api/checkout?plan=monthly|yearly`、`GET /api/license/claim?claim=`
- `POST /api/webhooks/lemonsqueezy`、`POST /api/webhooks/stripe`

## License
MIT © 2026 張俊文
