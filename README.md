# PixelSnap

**👉 線上使用：[https://pixelsnap.indiepixeltools.com/zh-tw/app](https://pixelsnap.indiepixeltools.com/zh-tw/app)**（免安裝、打開瀏覽器就能用，免費版每天 15 次匯出，內建像素編輯器可以手動修圖）

- 繁體中文：https://pixelsnap.indiepixeltools.com/zh-tw/app
- 简体中文：https://pixelsnap.indiepixeltools.com/zh-cn/app
- English：https://pixelsnap.indiepixeltools.com/app


PixelSnap 是我做的像素圖工具網站：可以把一般圖片轉成像素圖，也能修正 AI 生成的「假像素圖」（格子不是剛好一個像素、邊緣模糊的那種），再批次匯出 sprite sheet 給遊戲引擎用。後端跑在 Cloudflare Workers（免費方案）加 D1，線上版本在 https://pixelsnap.indiepixeltools.com 。

圖片處理全部在瀏覽器裡完成（`src/static/app.js.txt`），圖片不會上傳。Worker 負責送頁面、計算免費匯出次數、驗證授權金鑰和處理付款 webhook（`src/worker.js`）。執行時沒有載入任何第三方程式碼，色盤都是公開的顏色清單（PICO-8、Game Boy、CGA、NES、Endesga 32）。

網站有七種語言：英文在 `/`（x-default），繁體中文 `/zh-tw`、簡體中文 `/zh-cn/app`、日本語 `/ja`、Español `/es`、Português (Brasil) `/pt-br`、Deutsch `/de`。語言轉址是 `<head>` 裡的一小段 inline script（`pages.js` 裡的 `HEAD_JS`，CSP 用 `worker.js` 算出來的 SHA-256 hash 允許它執行）。有存過的選擇（`ps_lang`）優先；第一次來、而且停在英文頁的訪客，會照瀏覽器語言轉過去，繁體中文只對 zh-TW/HK/MO/Hant 生效，不會轉到簡體，而且那個頁面要真的有該語言版本才轉。爬蟲沒有存過的選擇，所以不會被轉址。`/ja/` 會 301 轉到 `/ja`。


## 最近更新（2026-12 ～ 2027-01）

- 介面改成霓虹街機夜城風的像素風格（背景、按鈕和字體都換成像素風），邏輯在 `src/neon-theme.js`、`src/neon-style.js`、`src/neon-assets.js`。
- 新增簡體中文工具頁和 SEO 頁面（`src/seo-dec28-*.js`，入口 `src/worker-seo-dec28.js`），英文、繁中、簡中可以直接切換。
- 改用自訂網域 https://pixelsnap.indiepixeltools.com 。
- 可以手動輸入像素寬高，支援非正方形輸出。
- 免費版匯出加上浮水印預覽，並新增一次性付費的 Pro pass（`src/i18n-pass.js`）。
- 免費版每天匯出次數從 5 次調成 15 次（2027-01-01）。
- 新增測試：浮水印、Pro pass、非正方形、匯出尺寸、審查修正項目（`tests/`）。
- 新增像素編輯器：轉換後可以在結果上手動修瑕疵，有鉛筆、橡皮擦（變透明）、油漆桶、滴管、直線和矩形（外框或填滿，快捷鍵 R）、筆刷 1～8 px、左右（X）／上下（Y）／兩者（X＋Y）鏡像、四方向或八方向填色、用鉛筆按住 Shift 拖曳畫直線、復原／重做、還原成轉換結果、整數倍縮放（符合視窗會取放得下的最大整數倍）、移動和像素格線。「任意顏色」是 Pro 功能，免費版匯出時會把不在所選調色盤裡的顏色換成最接近的調色盤顏色。捨棄編輯前會跳出站內的霓虹風格確認框。編輯本身免費，匯出仍照原本的次數、尺寸和浮水印規則。

## 像素編輯器

轉換後按結果下方的「編輯像素」，就能直接在像素圖上手動修瑕疵。編輯結果會用在預覽和所有匯出格式。

- 工具：鉛筆（B）、橡皮擦（E，擦成透明）、油漆桶（G）、滴管（I）、直線（L）、矩形（R，可選外框或填滿）、移動（H）
- 筆刷大小 1～8 px；用鉛筆或橡皮擦按住 Shift 拖曳可以畫直線
- 鏡像繪製：左右（X）、上下（Y）、左右＋上下（X＋Y）
- 油漆桶可切換四方向或八方向填色
- 復原／重做（Ctrl+Z、Ctrl+Shift+Z 或 Ctrl+Y），以及「還原成轉換結果」
- 縮放一律是整數倍，「符合視窗」會取放得下的最大整數倍
- 顏色預設從調色盤挑選；「任意顏色」是 Pro 功能，免費版匯出時會把不在所選調色盤裡的顏色換成最接近的調色盤顏色
- 改設定會重新轉換時，如果有手動編輯，會跳出站內的確認框詢問是否捨棄
- 手機可用：單指繪製、雙指縮放和移動，色塊至少 40 px
- 介面有繁體中文、简体中文、English 等語言

## 免費和 Pro

| | 免費 | Pro |
|---|---|---|
| 匯出次數 | 每個瀏覽器（裝置 id）每天 15 次，同一 IP 每天最多 30 次；每天 00:00 UTC（台灣 08:00）重置 | 不限 |
| 寬度／放大 | 64 px／×4 | 256 px／×16 |
| AI 格子修正 | ✔（輸出寬度 64 px 以內） | ✔ |
| 色盤 | 自動 8 色、PICO-8、Game Boy | 全部＋自訂 HEX＋自動 2 到 64 色＋不限色 |
| 抖色 | 無、Bayer | 另加 Floyd–Steinberg |
| Sprite sheet 批次 ZIP（PNG＋Aseprite JSON＋Godot 4 .tres＋Unity 切割設定） | — | ✔ |
| 匯出格式 | PNG | 另加 SVG、indexed PNG、色盤檔（.gpl/.hex/.pal）、十字繡圖樣 PDF、拼豆圖樣 PDF、顏色清單 CSV |

限制由 `/api/export` 把關：402 代表需要 Pro，429 代表當天次數用完，403 代表這組金鑰今天在超過 6 個瀏覽器上使用。因為圖片處理在使用者的瀏覽器裡，懂技術的人可以在 DevTools 裡繞過 Pro 限制；以 US$4 的價格來說，我接受這個情況。

免費版看的是輸出**寬度**，上限 64 px。例如寬 56 的 3:4 直式圖是 56x75，一樣算免費。放大倍率 x1 到 x4，三種色盤，Bayer 抖色。高度只有 512 px 的安全上限。Pro 寬度到 256 px、放大到 x16，並開放全部色盤、Floyd-Steinberg 和 sprite sheet。被拒絕時 402 會附一段白話的 `message`。每日重置時間（00:00 UTC）會由 app.js 換算成訪客自己的時區顯示（`.reset-utc`）。

## Pro 匯出格式

工具裡的格式選單（`#format`）會把 `format` 送到 `/api/export`。`png` 免費，`svg`、`indexed`、`palette`、`stitch`、`bead`、`csv` 是 Pro。免費使用者要求這些格式時會拿到 402（`features` 裡有 `format`，訊息會寫出是哪個格式），而且是在扣免費次數**之前**就拒絕；不認得的格式名稱回 400 `bad_format`；Pro 金鑰則回 `{ok:true, plan:"pro", format}`。跟其他匯出一樣，檔案是在瀏覽器裡產生的，所以伺服器只決定誰可以匯出，擋不住刻意在 DevTools 裡繞過的人。

| 格式 | 檔案 | 說明 |
|---|---|---|
| SVG | `pixelsnap.svg` | 每種顏色一個 `<path>`，由 1×1 格的連續段落組成，`shape-rendering="crispEdges"`，viewBox 等於像素尺寸，width/height 等於像素尺寸乘上選擇的放大倍率；透明像素不畫 |
| Indexed PNG | `pixelsnap_indexed.png` | 色彩類型 3、8 bit、原始像素尺寸（×1，忽略放大倍率），色表包含圖裡所有顏色（最多 256 色；有透明像素時最多 255 色加一個透明色）。透明色（tRNS）放在色盤**最後**一格，所以固定色盤時索引 n 會對應 .gpl / .hex / .pal 的第 n 行（自動色盤在色盤檔裡會合併相近色，indexed PNG 不會）。沒有在 Aseprite 裡實際測過，只用 Pillow 和逐位元組的解析器驗證 |
| 色盤檔 | `pixelsnap_palette.zip` | `.gpl`（GIMP/Aseprite/Krita）、`.hex`（一行一個 HEX）、`.pal`（JASC-PAL 0100，CRLF 換行）。固定色盤（PICO-8、Game Boy、NES、Endesga 32、CGA、自訂）照原本順序列出所有顏色；自動色盤列出合併相近色之後實際用到的顏色。ZIP 裡的項目會寫入真正的 DOS 日期時間 |
| 十字繡圖樣 | `pixelsnap_cross-stitch_chart.pdf` | 自己手寫的 A4 PDF 1.4：摘要＋圖例（符號、HEX、RGB、針數；超過 24 色時圖例分兩欄，確保圖例和說明都放得進第 1 頁）＋11/14/18 ct 的完成尺寸（es/pt/de 用小數逗號），超過一頁時附頁面分布圖，接著是圖樣本身，每頁最多 32×45 針（軸向平均切分，所以不會出現只剩一小條的頁面，例如寬 64 會切成 2 頁各 32），每 10 針一條粗線 |
| 拼豆圖樣 | `pixelsnap_bead_chart.pdf` | 做法相同，每張 29×29 的板子一頁，附該板的豆子數、總圖例和板子分布圖（列-欄）。如果使用者選的寬度會留下一小塊不完整的板子，工具會建議一個剛好填滿整板的寬度 |
| 顏色清單 | `pixelsnap_colours.csv` | 符號、hex、r、g、b、數量、百分比，最後一列是總計（UTF-8 加 BOM，試算表才讀得到符號） |

**PDF 文字。** 拉丁字母的標籤（en、es、pt、de）用標準的 Helvetica 字型。日文和繁體中文標籤則用 Noto Sans CJK（SIL OFL 1.1）的向量字形外框來畫，而且只放這些標籤用得到的字（`src/static/cjk-ja.json.txt`、`cjk-zh.json.txt`，由 `tools/build-cjk.py` 產生；匯出 ja/zh 圖樣時瀏覽器才會去抓，抓不到就改用英文標籤）。外框是用 Form XObject 畫的，沒有嵌入字型，所以 PDF 閱讀器裡的中日文**不能選取也不能搜尋**（Info 裡的標題是真正的文字）。符號從 64 個不容易看錯的字元裡挑，沒有 I/O/Q，8/5/2 旁邊不放 B/S/Z，沒有 b/d/p/q，也沒有左右鏡像的組合。

**相近色。** 使用自動色盤時，CIE76 ΔE 小於 3 的顏色會合併（同一組裡出現最多次的顏色留下），用在圖樣、CSV 和色盤檔。格式預覽會顯示合併後的顏色數，匯出也用同一張合併後的圖。固定色盤、SVG 和 indexed PNG 不會合併。

**範例。** `/samples/cross-stitch-chart-sample-<lang>.pdf` 和 `/samples/bead-chart-sample-<lang>.pdf`（en、zh、ja、es、pt、de）是一張 29×29 花朵圖的真實匯出結果，花朵是用程式畫的原創圖（`tools/make-samples.mjs`），內容嵌在 `src/samples.js`；`/static/sample-{stitch,bead}.png` 是圖樣格子的局部截圖。這些範例會出現在各語言的價格頁和兩篇手作教學頁。`tests/samples.test.mjs` 會在存起來的 PDF 和目前程式產生的結果不一致時失敗，這時用 `node tools/make-samples.mjs` 重新產生。教學頁的按鈕會連到 `/app?…&format=stitch|bead`（也有 `svg|indexed|palette|gpl|csv`）。

**付費提示文字。** 如果 `/api/export` 只因為格式而拒絕，工具會直接說明哪個是付費的（例如「PNG is free. The cross-stitch chart … is Pro.」），並附上該語言的價格頁連結；其他原因的拒絕則維持原本「請調整設定」的提示。

目前的限制：圖樣最多 64 色（受符號數量限制），indexed PNG 和色盤檔最多 256 色；PNG 以外的格式一次只能匯出一張圖（不能用 sprite sheet 批次）；透明像素在圖樣上會留白；顏色只有 HEX/RGB，**沒有對應 DMC/Anchor 繡線、Perler/Hama 拼豆，也沒有對應 Minecraft 方塊**；不會輸出 .ase/.aco/.aseprite 檔；還沒有黑白「只有符號」的列印模式。符號依照顏色數量由多到少分配（數量相同時比 HEX），所以同一張圖每次都會得到一樣的圖樣。想過但還沒做：給只需要一張圖樣的人買的一次性方案。

## 付款

**Lemon Squeezy 在 2026-11-16 停止接受新註冊，並會在 2027-03-31 停止處理付款**，不要再以它為主要方案。
目前預設改用 **Polar**（merchant of record，可以透過 Stripe Connect Express 付款給台灣的個人，也提供客戶入口和授權金鑰）。
沒有設定任何金流時，價格頁的按鈕會顯示「Coming soon」（中文版是「即將開放」），`/api/checkout` 回 503。

### Polar 設定（建議）
1. 在 polar.sh 建立 organization，再建立商品「PixelSnap Pro」，設月費（US$4）和年費（US$29）兩個價格。
2. 幫商品加上 **License Keys** benefit（前綴例如 `PIXELSNAP`）。Polar 會把金鑰寄給買家，也會顯示在客戶入口，訂閱結束時撤銷。
3. 幫兩個價格各建立結帳連結，成功頁設 `https://pixelsnap.indiepixeltools.com/success`。
4. Worker 的變數／secret：
   - `POLAR_ORGANIZATION_ID`（必填，其他 organization 的金鑰會被拒絕）
   - `POLAR_BENEFIT_ID`（選填，只接受這個 benefit 的金鑰）
   - `POLAR_CHECKOUT_URL_MONTHLY`、`POLAR_CHECKOUT_URL_YEARLY`
   - `POLAR_PORTAL_URL` = `https://polar.sh/<org-slug>/portal`（遺失金鑰和取消頁會連到這裡）
   - `POLAR_API_BASE` = `https://sandbox-api.polar.sh`，只在 sandbox 測試時設定
不需要 webhook：金鑰會拿去 `/v1/customer-portal/license-keys/validate` 驗證，結果在 D1 快取 6 小時（Polar 掛掉時有 3 天寬限）。

### Pro pass（一次性、會到期、不續訂），設定完成前不會開放

給只需要做一件事（例如一張十字繡或拼豆圖樣）的人：**US$3 買 3 天 Pro**，付一次，不是訂閱。做法是再開一個 Polar 商品，有**自己的** License Keys benefit，並設定購買後 N 天到期（Polar 一次性商品的「Expires」從付款時間開始算；訂閱的金鑰不受這個設定影響）。以下 Worker 變數／secret 全部設好之前，網站上不會顯示也不會販售：
- `PASS_ENABLED=1`
- `POLAR_CHECKOUT_URL_PASS`：pass 商品的結帳連結（成功頁 `https://pixelsnap.indiepixeltools.com/success?pass=1`）
- `POLAR_PASS_BENEFIT_ID`：pass 商品的 License Keys benefit id（也用來辨認 pass 金鑰）
- 選填 `PASS_DAYS`（預設 3，限制在 2 到 14 之間，必須和 benefit 的到期天數一致）和 `PASS_PRICE_USD`（只用於顯示，預設 `3`）

運作方式：pass 金鑰跟其他 Polar 金鑰一樣驗證；屬於 pass benefit 的金鑰一定要有 `expires_at`，而且不能超過 31 天後，否則拒絕（這樣 benefit 就算設錯，也不會變成永久金鑰）。就算 Polar 的回應還在快取裡，這邊也會重新檢查 `expires_at`。pass 的驗證結果只快取 1 小時而不是 6 小時，退款後比較快生效。`/api/status` 和 `/api/license/activate` 會回 `kind: "pass"`，工具上顯示「Pro pass (ends …)」。`PASS_ENABLED=1` 時，舊的 Lemon Squeezy / Stripe webhook 收到的一次性訂單會變成 `PASS_DAYS` 天的 pass（licenses.plan = `pass`），而不是永久金鑰。不需要 Polar webhook，也不用改資料庫結構。測試：`node tests/pass.test.mjs`（單元、webhook、到期、6 種語言）和 `npm run test:pass-ui`（headless Chrome）。

### Lemon Squeezy / Stripe（舊方案，仍可使用）
`LEMONSQUEEZY_CHECKOUT_URL_MONTHLY|YEARLY`、`LEMONSQUEEZY_WEBHOOK_SECRET`（webhook 在 `/api/webhooks/lemonsqueezy`），或
`STRIPE_PAYMENT_LINK_MONTHLY|YEARLY`、`STRIPE_WEBHOOK_SECRET`（`/api/webhooks/stripe`）、`STRIPE_PORTAL_URL`。
這些會透過 `/success` 的領取流程發出 `PS-XXXX-XXXX-XXXX-XXXX` 格式的金鑰。

其他變數：`HASH_SALT`（secret，必填）、`CONTACT_EMAIL`（聯絡信箱，在 Cloudflare 設定）、`SITE_URL`。

### 手動發金鑰
```bash
wrangler d1 execute pixelsnap-db --remote --command "INSERT INTO licenses (key,plan,status,provider,external_id,expires_at,created_at) VALUES ('PS-AAAA-BBBB-CCCC-DDDD','pro','active','manual','m-1',NULL,datetime('now'))"
wrangler d1 execute pixelsnap-db --remote --command "UPDATE licenses SET status='expired' WHERE key='PS-AAAA-BBBB-CCCC-DDDD'"
```

## 部署
```bash
npm i
wrangler d1 execute pixelsnap-db --remote --file=schema.sql   # 可以重複執行（CREATE TABLE IF NOT EXISTS）
wrangler deploy
```

## 測試
```bash
npm test                       # 核心（合成格子、結果一致性、sheet/.tres/JSON/zip）＋格式（SVG/GPL/HEX/PAL/CSV/indexed PNG/PDF，用 python、PIL 和 poppler 讀回來檢查）＋API＋webhook＋SEO（所有語言）＋i18n
npm run test:real              # 用 github.com/KennethJAllen/proper-pixel-art 的真實 AI 像素圖（需要網路和 python3 Pillow）
npx wrangler d1 execute pixelsnap-db --local --file=schema.sql && npx wrangler dev --local --port 8799 &
IMG_DIR=<放 demon.png、bat.png、ash.png 的資料夾> npm run test:ui    # headless Chrome，桌機＋390px 手機
# 本機測 Pro：node tests/dev-server.mjs 會在記憶體裡放一組測試金鑰 PS-DEVT-ESTK-EYAA-AAAA；設 PS_TEST_LICENSE=<key> 會開啟 Pro 下載檢查（一組金鑰一天可用 6 個瀏覽器）
```
Godot 4 的 `.tres` 輸出有用 Godot 4.3 headless 載入確認過（3 格，區域和 FPS 都正確）。

注意：`package.json` 的 `npm test` 和 `test:pass-ui` 會呼叫 `tests/pass.test.mjs` 和 `tests/pass.ui.test.mjs`，但這兩個檔案目前不在 repo 裡，所以直接跑 `npm test` 會在最後一步找不到檔案。

## 已知限制
- 格子修正假設格子是正方形而且看得到格線；照片或繪畫類的圖會改用一般縮小，介面上會說明。
- Sprite sheet 只用一種格子大小（最大的那一格），每一格靠左上對齊，沒有逐格裁切或設定軸心。
- Unity 沒有內建的 JSON 圖集匯入，所以 ZIP 裡附的是 Sprite Editor 用的精確格線切割設定。

## 多語言（i18n）
- `src/i18n.js` 列出語言並組成字串表，`src/i18n-strings.js` 用 `[English, ja, es, pt-BR, de]` 的列來存。英文原文就是 key，所以頁面如果用到沒有對應列的字串，會退回英文，而且 `tests/i18n.test.mjs` 會失敗。英文和繁體中文直接寫在 `src/pages.js` 裡（`t(o, en, zh)`，有 `{placeholders}` 的用 `tf`）。
- 工具本身的訊息來自 `/static/i18n-<lang>.js`（`window.PS_I18N`，由 `CLIENT_ROWS` 產生），在 `app.js.txt` 裡用 `T()` / `F()` 取用。
- 首頁、工具、價格頁和教學總覽英文、繁中、日、西、葡、德六種語言都有，簡體中文有工具頁和價格頁。隱私權、條款、授權說明、AI 修正頁和引擎匯出頁只有英文和繁體中文（其他語言會連到英文頁，並標示「(EN)」）。教學文章是一篇一篇翻譯的，`langsOf()` 會依照實際存在的版本決定 hreflang 和 sitemap 項目。
- 各語言的教學資料放在 `src/landing-<lang>.js`（slug 對應欄位），裡面的連結用 `{{L}}` 代表語言前綴。`tests/seo.test.mjs` 對每種語言套用同一套品質檢查。
- 瀏覽器測試需要本機伺服器：先跑 `node tests/dev-server.mjs 8799`（真正的 worker 程式碼，D1 放在記憶體），再跑 `BASE_URL=http://127.0.0.1:8799 IMG_DIR=<dir> node tests/ui.test.mjs`。UI 測試也會打開教學頁連過去的每一組預設參數，檢查有沒有套用。

付款完成後 Polar 會把買家導到 `/success`，這一頁六種語言都有、設為 noindex，head 裡的 script 會保留網址參數，把訪客帶到存過的或瀏覽器的語言。

## 教學頁和 SEO

`src/landing*.js` 放的是程式產生的教學頁（英文 26 篇，加上翻譯：繁體中文 9 篇、日文 4 篇，西班牙文、葡萄牙文、德文各 5 篇）。`src/pages.js` 產生頁面時會加上 canonical、hreflang（只列實際存在的語言）、Open Graph，以及 Breadcrumb/Article JSON-LD；`/sitemap.xml` 也是從同一份清單產生。`tests/seo.test.mjs` 負責品質檢查（標題和描述長度、只有一個 h1、最少字數、沒有幾乎重複的頁面、站內連結都能打開、色盤和工具裡的一致）。社群預覽圖用 `node tools/make-og.mjs` 產生。像 `/app?width=32&palette=pico8&dither=bayer&gridfix=1` 這樣的連結可以直接帶入工具設定。

## 授權
MIT © 2026 張俊文
