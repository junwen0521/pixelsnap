// PixelSnap page templates. (c) 2026 張俊文, MIT License.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function layout(o, title, desc, path, body, extraHead) {
  const url = o.origin + (path === "/" ? "/" : path);
  return '<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + "</title>" +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<link rel="canonical" href="' + esc(url) + '">' +
    '<meta property="og:type" content="website"><meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '"><meta property="og:url" content="' + esc(url) + '">' +
    '<meta name="twitter:card" content="summary">' +
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/static/style.css">' +
    (extraHead || "") + "</head><body>" +
    '<header class="nav"><a class="brand" href="/">▦ PixelSnap</a><nav>' +
    '<a href="/app">開始轉換</a><a href="/ai-pixel-art-fix">AI 像素圖修復</a><a href="/pricing">定價</a></nav></header>' +
    "<main>" + body + "</main>" +
    '<footer><p>© 2026 PixelSnap · <a href="/pricing">定價</a> · <a href="/privacy">隱私權政策</a> · <a href="/terms">服務條款</a></p>' +
    "<p>圖片全程在你的瀏覽器內處理，不會上傳到伺服器。</p></footer></body></html>";
}

const ldApp = (o) => '<script type="application/ld+json">' + JSON.stringify({
  "@context": "https://schema.org", "@type": "WebApplication", name: "PixelSnap", url: o.origin + "/",
  applicationCategory: "DesignApplication", operatingSystem: "Any (browser)", inLanguage: "zh-TW",
  offers: [{ "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free" }, { "@type": "Offer", price: "4", priceCurrency: "USD", name: "Pro（月繳）" }],
}) + "<\/script>";

function home(o) {
  return layout(o, "PixelSnap｜圖片轉像素圖、AI 像素圖修復、精靈圖批次轉換",
    "把照片、插畫或 AI 生成的「假像素圖」轉成乾淨、對齊網格、限定調色盤的遊戲用像素素材。支援 PICO-8、Game Boy、NES 調色盤、抖色、精靈圖批次轉換。瀏覽器內處理，不上傳。", "/",
    '<section class="hero"><h1>把任何圖片變成<span class="hl">可以直接放進遊戲</span>的像素素材</h1>' +
    "<p>PixelSnap 專為獨立遊戲開發者設計：自動偵測 AI 像素圖的真實網格、清掉模糊的「混像素」、統一調色盤，再一次輸出整張精靈圖（sprite sheet）和座標 JSON。</p>" +
    '<p><a class="btn" href="/app">免費開始轉換</a> <a class="btn ghost" href="/pricing">看 Pro 功能</a></p></section>' +
    '<section class="grid3">' +
    "<div class=card><h3>🧩 AI 像素圖修復</h3><p>PixelLab、Midjourney 產出的像素風圖常常不在網格上、邊緣糊成一團。PixelSnap 會自動找出真正的像素大小，把每一格吸附成單一顏色。</p></div>" +
    "<div class=card><h3>🎨 限定調色盤</h3><p>內建 PICO-8、Game Boy、NES、Endesga 32 等經典調色盤，或貼上自己的 HEX 色票，讓整套素材顏色一致。</p></div>" +
    "<div class=card><h3>🗂️ 精靈圖批次轉換</h3><p>一次丟進多張動畫影格，用同一組調色盤轉換、自動排成 sprite sheet，附 Unity / Godot 可讀的影格座標 JSON。</p></div>" +
    "</section>" +
    '<section class="card"><h2>免費版 vs Pro</h2><table class="cmp"><tr><th></th><th>免費</th><th>Pro</th></tr>' +
    "<tr><td>每日匯出次數</td><td>" + o.freeDaily + " 次</td><td>無限</td></tr>" +
    "<tr><td>輸出寬度</td><td>最大 64 px</td><td>最大 256 px</td></tr>" +
    "<tr><td>放大倍率</td><td>×1–×4</td><td>×1–×16</td></tr>" +
    "<tr><td>調色盤</td><td>自動 8 色、PICO-8、Game Boy</td><td>全部＋自訂 HEX＋自動最多 64 色</td></tr>" +
    "<tr><td>抖色</td><td>無、Bayer</td><td>＋Floyd–Steinberg</td></tr>" +
    "<tr><td>AI 像素圖網格修復</td><td>可預覽</td><td>可匯出</td></tr>" +
    "<tr><td>精靈圖批次＋JSON</td><td>—</td><td>✔</td></tr></table></section>" +
    '<section class="card faq"><h2>常見問題</h2>' +
    "<h3>圖片會被上傳嗎？</h3><p>不會。所有影像處理都在你的瀏覽器裡完成，伺服器只記錄匯出次數（用不可還原的雜湊值）。</p>" +
    "<h3>轉出來的圖可以商用嗎？</h3><p>可以。輸出的圖片版權屬於你（前提是原圖你有權使用）。</p>" +
    "<h3>跟一般「圖片轉像素」網站差在哪？</h3><p>一般工具只是縮小再放大。PixelSnap 針對遊戲素材：網格對齊、統一調色盤、批次精靈圖與座標檔。</p></section>",
    ldApp(o));
}

function app(o) {
  return layout(o, "線上圖片轉像素圖工具｜PixelSnap", "上傳圖片，選擇像素寬度、調色盤和抖色，即時預覽並匯出 PNG。支援 AI 像素圖網格修復與精靈圖批次轉換。", "/app",
    '<h1 class="sr">圖片轉像素圖</h1><div class="app">' +
    '<aside class="panel">' +
    '<div class="plan" id="plan">讀取方案中…</div>' +
    '<label class="drop" id="drop"><input type="file" id="file" accept="image/*" multiple><span>點此選擇圖片、拖曳進來，或 Ctrl+V 貼上<br><small>選多張＝精靈圖批次（Pro）</small></span></label>' +
    '<label>像素寬度 <b id="wv">48</b> px<input type="range" id="width" min="8" max="256" value="48"></label>' +
    '<label><input type="checkbox" id="gridfix"> AI 像素圖網格修復 <span class="pro">Pro 匯出</span></label>' +
    '<p class="hint" id="gridinfo"></p>' +
    '<label>調色盤<select id="palette">' +
    '<option value="auto8">自動 8 色</option><option value="pico8">PICO-8（16 色）</option><option value="gameboy">Game Boy（4 色）</option>' +
    '<option value="nes">NES（55 色）· Pro</option><option value="endesga32">Endesga 32 · Pro</option><option value="cga">CGA（16 色）· Pro</option>' +
    '<option value="autoN">自動 N 色 · Pro</option><option value="custom">自訂 HEX · Pro</option><option value="none">不限色 · Pro</option></select></label>' +
    '<label id="ncolWrap" hidden>自動色數 <b id="nv">16</b><input type="range" id="ncol" min="2" max="64" value="16"></label>' +
    '<label id="customWrap" hidden>自訂色票（HEX，以空白或逗號分隔）<textarea id="custom" rows="3" placeholder="#000000 #ffffff #ff004d"></textarea></label>' +
    '<label>抖色<select id="dither"><option value="none">無</option><option value="bayer">Bayer 4×4</option><option value="floyd">Floyd–Steinberg · Pro</option></select></label>' +
    '<label><input type="checkbox" id="outline"> 外框描邊（透明背景時）</label>' +
    '<label>匯出放大 ×<b id="sv">4</b><input type="range" id="scale" min="1" max="16" value="4"></label>' +
    '<button class="btn" id="export" disabled>匯出 PNG</button>' +
    '<p class="msg" id="msg" role="status"></p>' +
    '<details><summary>輸入 Pro 授權碼</summary><input id="lic" placeholder="PS-XXXX-XXXX-XXXX-XXXX" autocomplete="off"><button class="btn small" id="act">啟用</button> <button class="btn small ghost" id="deact">移除</button></details>' +
    "</aside>" +
    '<section class="stage"><div class="view"><h2>原圖</h2><canvas id="src"></canvas></div><div class="view"><h2>像素結果 <small id="dim"></small></h2><canvas id="out"></canvas></div>' +
    '<div id="frames" class="frames"></div></section></div>' +
    '<script src="/static/app.js" defer><\/script>');
}

function pricing(o) {
  const c = o.checkout || {};
  const btn = (plan, label) => c.provider && c[plan]
    ? '<button class="btn buy" data-plan="' + plan + '">' + label + "</button>"
    : '<button class="btn" disabled>即將開放</button>';
  return layout(o, "定價｜PixelSnap Pro", "PixelSnap 免費版每日 " + o.freeDaily + " 次匯出；Pro 月繳 US$4 或年繳 US$29，解鎖無限匯出、256px、全部調色盤、AI 網格修復與精靈圖批次。", "/pricing",
    '<h1>定價</h1><div class="grid3">' +
    '<div class="card price"><h2>免費</h2><p class="amt">US$0</p><ul><li>每日 ' + o.freeDaily + " 次匯出</li><li>最大 64 px、×4 放大</li><li>自動 8 色、PICO-8、Game Boy</li><li>Bayer 抖色</li></ul><a class=\"btn ghost\" href=\"/app\">開始使用</a></div>" +
    '<div class="card price hot"><h2>Pro 月繳</h2><p class="amt">US$4<small>/月</small></p><ul><li>無限匯出</li><li>最大 256 px、×16 放大</li><li>全部調色盤＋自訂 HEX＋自動 64 色</li><li>Floyd–Steinberg 抖色</li><li>AI 像素圖網格修復</li><li>精靈圖批次＋座標 JSON</li></ul>' + btn("monthly", "訂閱月繳") + "</div>" +
    '<div class="card price"><h2>Pro 年繳</h2><p class="amt">US$29<small>/年</small></p><ul><li>Pro 全部功能</li><li>約省 40%</li></ul>' + btn("yearly", "訂閱年繳") + "</div></div>" +
    (c.provider ? "" : '<p class="notice">付款功能即將開放。目前所有人都可以免費使用免費版功能。</p>') +
    '<section class="card faq"><h2>付款常見問題</h2><h3>怎麼拿到授權碼？</h3><p>付款完成後回到本站的「付款完成」頁面，授權碼會自動顯示，並儲存在這個瀏覽器；同一組授權碼可在你自己的其他裝置輸入。</p>' +
    "<h3>可以隨時取消嗎？</h3><p>可以，取消後在已付費期間結束前仍可使用 Pro。</p><h3>退款</h3><p>首次購買 7 天內可申請全額退款，詳見<a href=\"/terms\">服務條款</a>。</p></section>" +
    '<script src="/static/app.js" defer><\/script>');
}

function success(o) {
  return layout(o, "付款完成｜PixelSnap", "PixelSnap Pro 付款完成，取得授權碼。", "/success",
    '<section class="card"><h1>感謝購買 PixelSnap Pro</h1><p id="claimMsg">正在取得你的授權碼…（付款通知可能需要幾秒到一分鐘）</p><p><code id="claimKey"></code></p><p><a class="btn" href="/app">開始使用</a></p></section>' +
    '<script src="/static/app.js" defer><\/script>', '<meta name="robots" content="noindex">');
}

function guide(o) {
  return layout(o, "AI 生成的像素圖為什麼糊糊的？教你修成真正的像素圖｜PixelSnap",
    "AI 產生的像素風圖片常有混像素（mixels）、網格不齊、顏色太多。說明原因與修復步驟，並用 PixelSnap 自動偵測網格、統一調色盤。", "/ai-pixel-art-fix",
    '<article class="card prose"><h1>AI 生成的像素圖為什麼糊糊的？怎麼修成真正的像素圖</h1>' +
    "<p>用 AI 生成「pixel art」時，輸出的其實是一張 1024×1024 的一般圖片，只是看起來像像素圖。放大看會發現：每個「像素」大小不一、邊緣有漸層、同一塊顏色裡混了十幾種相近色。直接放進遊戲引擎，縮放後就會閃爍、糊掉。</p>" +
    "<h2>三個常見問題</h2><ol><li><b>網格不齊</b>：假像素的大小約是 8–16 個真像素，但不是整數倍。</li><li><b>混像素（mixels）</b>：同一張圖裡出現不同大小的像素。</li><li><b>顏色過多</b>：抗鋸齒和壓縮雜訊讓一張 16 色的圖變成上千色。</li></ol>" +
    "<h2>修復步驟</h2><ol><li>找出真實的像素格大小與偏移（PixelSnap 會分析欄、列的顏色變化週期自動偵測）。</li><li>每一格取主色，而不是平均色，避免邊緣變髒。</li><li>套用固定調色盤（例如 PICO-8 或自動 16 色），統一整套素材。</li><li>以整數倍放大匯出，並在引擎裡關閉濾波（Unity：Filter Mode = Point；Godot：Texture Filter = Nearest）。</li></ol>" +
    '<p><a class="btn" href="/app">用 PixelSnap 試試看</a></p></article>');
}

function privacy(o) {
  return layout(o, "隱私權政策｜PixelSnap", "PixelSnap 如何處理你的資料。", "/privacy",
    '<article class="card prose"><h1>隱私權政策</h1><p>最後更新：2026 年 12 月 10 日</p>' +
    "<h2>圖片</h2><p>你選擇的圖片只在你的瀏覽器中處理，不會傳送到我們的伺服器，我們也無法看到。</p>" +
    "<h2>用量紀錄</h2><p>為了執行免費版每日匯出次數限制，我們會把「你的 IP 位址＋日期＋隨機鹽值」經過 SHA-256 雜湊後的值與當日次數存放在 Cloudflare D1 資料庫。我們不儲存原始 IP。雜湊值每天都不同，無法用來跨日追蹤你。</p>" +
    "<h2>購買與授權碼</h2><p>付款由第三方金流（Lemon Squeezy 或 Stripe）處理，我們不會取得你的信用卡資料。金流會通知我們你的電子郵件、訂單或訂閱編號，我們僅將其用於發放與管理授權碼、處理退款與客服。授權碼儲存在你的瀏覽器 localStorage。</p>" +
    "<h2>Cookie 與追蹤</h2><p>本站目前不使用廣告或第三方追蹤 Cookie。</p>" +
    "<h2>服務供應商</h2><p>本站架設在 Cloudflare Workers，Cloudflare 可能為安全與運作需要處理連線資訊。</p>" +
    "<h2>你的權利</h2><p>你可以要求查詢或刪除與你電子郵件相關的授權資料，請透過購買收據上的聯絡方式與我們聯繫。</p></article>");
}

function terms(o) {
  return layout(o, "服務條款｜PixelSnap", "使用 PixelSnap 的條款。", "/terms",
    '<article class="card prose"><h1>服務條款</h1><p>最後更新：2026 年 12 月 10 日</p>' +
    "<ol><li><b>服務內容</b>：PixelSnap 提供在瀏覽器內把圖片轉換為像素圖的工具，分為免費版與付費 Pro 版。</li>" +
    "<li><b>你的內容</b>：你須擁有或有權使用上傳到工具中的圖片。輸出圖片的權利歸你所有，本服務不主張任何權利。</li>" +
    "<li><b>Pro 授權</b>：Pro 授權碼限購買者本人使用，可在本人的多台裝置使用，不得公開分享或轉售。發現濫用時我們得停用該授權碼。</li>" +
    "<li><b>訂閱與取消</b>：訂閱依所選週期自動續訂，可隨時於金流的客戶入口取消，取消後於已付期間結束時停止。</li>" +
    "<li><b>退款</b>：首次購買後 7 天內可申請全額退款；退款後授權碼即失效。</li>" +
    "<li><b>免責</b>：本服務依「現狀」提供，不保證不中斷或無錯誤。在法律允許範圍內，我們對使用本服務造成的間接損失不負責任，賠償上限為你過去 12 個月實際支付的金額。</li>" +
    "<li><b>變更</b>：我們可能更新本條款或價格，重大變更會在本頁公告；已付費期間不受影響。</li>" +
    "<li><b>準據法</b>：本條款以中華民國法律為準據法。</li></ol></article>");
}

function notFound(o) {
  return layout(o || { origin: "" }, "找不到頁面｜PixelSnap", "找不到頁面", "/404", '<section class="card"><h1>找不到這個頁面</h1><p><a href="/">回首頁</a></p></section>', '<meta name="robots" content="noindex">');
}

export function renderPage(path, o) {
  switch (path) {
    case "/": return home(o);
    case "/app": return app(o);
    case "/pricing": return pricing(o);
    case "/success": return success(o);
    case "/ai-pixel-art-fix": return guide(o);
    case "/privacy": return privacy(o);
    case "/terms": return terms(o);
    case "/404": return notFound(o);
    default: return null;
  }
}
