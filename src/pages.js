// PixelSnap page templates (English + 繁體中文). (c) 2026 張俊文, MIT License.
import { GUIDES, GROUPS, PALETTES, EXTRA_PALETTES, STATIC_GUIDES } from "./landing.js";
import { LOCALES, BY, ALL, localPath, tl } from "./i18n.js";
// Language redirect, inline in <head> so there is no flash of the wrong language (allowed by a SHA-256 hash in the CSP, see worker.js).
// Saved choice (ps_lang) wins; otherwise a first visit on an English page follows the browser language (zh only for zh-TW/HK/MO/Hant, never Simplified).
export const HEAD_JS = "(function(){try{var h=document.documentElement,cur=h.getAttribute(\"data-cur\")||\"en\",av=(h.getAttribute(\"data-avail\")||\"\").split(\",\"),P={en:\"\",zh:\"/zh-tw\",ja:\"/ja\",es:\"/es\",pt:\"/pt-br\",de:\"/de\"},s=null;try{s=localStorage.getItem(\"ps_lang\")}catch(e){}var want=null;if(s&&P.hasOwnProperty(s))want=s;else if(cur===\"en\"){var n=((navigator.languages&&navigator.languages[0])||navigator.language||\"\").toLowerCase(),k=n.slice(0,2);if(k===\"zh\")want=/^zh-(tw|hk|mo|hant)/.test(n)?\"zh\":null;else if(P.hasOwnProperty(k))want=k}if(!want||want===cur||av.indexOf(want)<0)return;var p=location.pathname,pre=P[cur];if(pre&&(p===pre||p.indexOf(pre+\"/\")===0))p=p.slice(pre.length)||\"/\";p=p.replace(/\\/+$/,\"\")||\"/\";location.replace(P[want]+(p===\"/\"&&P[want]?\"\":p)+location.search+location.hash)}catch(e){}})();";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// English lives at the root (main market, x-default); every other language under its own prefix (see i18n.js).
const STATIC_PATHS = ["/", "/app", "/pricing", "/ai-pixel-art-fix", "/sprite-sheet-export", "/guides", "/license", "/privacy", "/terms", "/tokushoho"];
export const PUBLIC_PATHS = STATIC_PATHS.concat(Object.keys(GUIDES).map((s) => "/" + s));
// Languages a public path exists in: the tool, pricing and the guide hub in every language, the legal/help pages in en + zh,
// programmatic guides only where written.
const STATIC_LANGS = { "/": ALL, "/app": ALL, "/pricing": ALL, "/guides": ALL, "/success": ALL, "/tokushoho": ["ja"] }; // Japanese 「特定商取引法に基づく表記」 page, Japanese only
export const langsOf = (path) => { const g = GUIDES[path.slice(1)]; return g ? ALL.filter((l) => g[l]) : STATIC_LANGS[path] || ["en", "zh"]; };
export const SITEMAP_ENTRIES = PUBLIC_PATHS.map((path) => ({ path, langs: langsOf(path) }));
const GSC_TOKEN = "rSvFirmnCI31pwbzkm7TOcCO8fF5hyZ_wvf08cu8p4w"; // Google Search Console HTML-tag verification (public by design)
export const lastmod = () => UPDATED;
export const INDEXNOW_KEY = "9f2c61b7d04e48a5b3e8c1d7a6f05e93";
export { localPath };
// t(o, english, zhTW): English and Traditional Chinese are written inline; ja/es/pt/de come from the string tables (i18n-strings.js).
const t = (o, en, zh) => (o.lang === "en" ? en : o.lang === "zh" ? zh : tl(o.lang, en));
// Same with {placeholders}; the English template is the table key.
const tf = (o, en, zh, v) => { let s = t(o, en, zh); for (const k of Object.keys(v)) s = s.split("{" + k + "}").join(v[k]); return s; };
const href = (o, p) => localPath(o.lang, p);
// A link to path p from a page in language o.lang; pages that do not exist in that language link to the English page.
const pathIn = (o, p) => (langsOf(p).includes(o.lang) ? localPath(o.lang, p) : localPath("en", p));
const UPDATED = "2026-12-10";

const KIT_URL = "https://godot-pixel-starter.wuyoung877.workers.dev/";
const CRAFT_SAMPLES = { "photo-to-cross-stitch-pixel-pattern": "stitch", "photo-to-perler-bead-pattern": "bead" };
const CRAFT_SLUGS = ["photo-to-cross-stitch-pixel-pattern", "photo-to-perler-bead-pattern"]; // guides whose payoff is a printable chart (a Pro export): the one-time pass is pitched there
const KIT_SLUGS = ["godot-4-spriteframes-import", "pixel-art-integer-scaling", "sprite-sheet-maker"];
// English only: the kit is sold in English. Contextual cross-sell for readers who are making a Godot game.
function kitPromo(o) {
  if (o.lang !== "en") return "";
  return '<aside class="card ctabox"><h2>Starting a Godot 4 game?</h2><p><a href="' + KIT_URL + '" rel="noopener">Pixel Starter Kit</a> is a pixel-perfect 2D starter for Godot 4.4+: platformer and top-down controllers, save slots, settings with key rebinding, touch controls and about 135 automated tests. One-time US$12, royalty-free in unlimited commercial games. <a href="' + KIT_URL + '#demo" rel="noopener">Play the demo in your browser</a>.</p><p>Free Godot 4 guides: <a href="' + KIT_URL + 'tutorials/coyote-time-jump-buffering-godot-4" rel="noopener">coyote time and jump buffering</a>, <a href="' + KIT_URL + 'tutorials/godot-4-pixel-perfect-settings" rel="noopener">pixel-perfect project settings</a>, <a href="' + KIT_URL + 'tutorials/godot-4-atomic-json-save-system" rel="noopener">crash-safe saves</a> and a <a href="' + KIT_URL + 'godot-jump-calculator" rel="noopener">jump and gravity calculator</a>.</p></aside>';
}

// Language menu: every other language; a page that has no version there links to that language's home page.
function langMenu(o, path) {
  const have = langsOf(path);
  const items = LOCALES.filter((l) => l.code !== o.lang).map((l) => {
    const exact = have.includes(l.code);
    return '<li><a class="lang" data-lang="' + l.code + '" lang="' + l.html + '" href="' + esc(localPath(l.code, exact ? path : "/")) + '"' + (exact ? ' hreflang="' + l.hreflang + '"' : "") + ">" + l.name + "</a></li>";
  }).join("");
  return '<details class="langmenu"><summary aria-label="Language">🌐 ' + BY[o.lang].name + "</summary><ul>" + items + "</ul></details>";
}
// Footer/nav link to a page that may only exist in English: marked "(EN)" when it falls back.
function link(o, p, label) {
  const local = langsOf(p).includes(o.lang);
  return '<a href="' + pathIn(o, p) + '"' + (local ? "" : ' hreflang="en"') + ">" + label + (local ? "" : " (EN)") + "</a>";
}

function layout(o, path, title, desc, body, extraHead) {
  const url = o.origin + href(o, path);
  const L = BY[o.lang];
  const noindex = /noindex/.test(extraHead || "");
  const have = langsOf(path);
  const alts = !noindex && have.length > 1
    ? have.map((l) => '<link rel="alternate" hreflang="' + BY[l].hreflang + '" href="' + esc(o.origin + localPath(l, path)) + '">').join("") + '<link rel="alternate" hreflang="x-default" href="' + esc(o.origin + localPath("en", path)) + '">' : "";
  return '<!doctype html><html lang="' + L.html + '" data-cur="' + o.lang + '" data-avail="' + have.join(",") + '"><head><meta charset="utf-8"><script>' + HEAD_JS + '<\/script>' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + "</title>" +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<link rel="canonical" href="' + esc(url) + '">' + alts +
    '<meta name="google-site-verification" content="' + GSC_TOKEN + '">' +
    (noindex ? "" : '<meta name="robots" content="index,follow,max-image-preview:large">') +
    '<meta name="theme-color" content="#1d1b2e"><meta property="og:site_name" content="PixelSnap">' +
    '<meta property="og:image" content="' + esc(o.origin + "/og.png") + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta property="og:image:alt" content="PixelSnap: fix AI pixel art, convert images to pixel art, export sprite sheets">' +
    '<meta name="twitter:image" content="' + esc(o.origin + "/og.png") + '">' +
    '<meta property="og:type" content="website"><meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '"><meta property="og:url" content="' + esc(url) + '">' +
    '<meta property="og:locale" content="' + L.og + '"><meta name="twitter:card" content="summary_large_image">' +
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/static/style.css">' +
    (extraHead || "") + '</head><body data-page="' + esc(path) + '" data-langs="' + have.join(",") + '">' +
    '<header class="nav"><a class="brand" href="' + href(o, "/") + '">▦ PixelSnap</a><nav>' +
    '<a href="' + href(o, "/app") + '">' + t(o, "Open the tool", "開始轉換") + "</a>" +
    (langsOf("/ai-pixel-art-fix").includes(o.lang) ? '<a href="' + href(o, "/ai-pixel-art-fix") + '">' + t(o, "Fix AI pixel art", "AI 像素圖修復") + "</a>" : "") +
    '<a href="' + href(o, "/guides") + '">' + t(o, "Guides", "教學") + "</a>" +
    '<a href="' + href(o, "/pricing") + '">' + t(o, "Pricing", "定價") + "</a>" +
    langMenu(o, path) + "</nav></header>" +
    "<main>" + body + "</main>" +
    "<footer><p>© 2026 PixelSnap · " +
    link(o, "/pricing", t(o, "Pricing", "定價")) + " · " +
    link(o, "/guides", t(o, "Guides", "教學")) + " · " +
    link(o, "/sprite-sheet-export", t(o, "Engine export", "引擎匯出")) + " · " +
    link(o, "/license", t(o, "Lost key / cancel", "找回授權碼／取消訂閱")) + " · " +
    link(o, "/privacy", t(o, "Privacy", "隱私權政策")) + " · " +
    link(o, "/terms", t(o, "Terms", "服務條款")) + " · " +
    '<a href="/ja/tokushoho" lang="ja"' + (o.lang === "ja" ? "" : ' hreflang="ja"') + ">特定商取引法に基づく表記</a> · " +
    '<a href="https://godot-pixel-starter.wuyoung877.workers.dev/" rel="noopener">' + t(o, "More from us: Pixel Starter Kit for Godot", "我們的其他作品：Godot 像素起手套件") + "</a></p>" +
    "<p>" + t(o, "Images are processed in your browser and never uploaded.", "圖片全程在你的瀏覽器內處理，不會上傳到伺服器。") +
    " " + t(o, "Contact", "聯絡") + ': <a href="mailto:' + esc(o.contact) + '">' + esc(o.contact) + "</a></p></footer>" +
    (BY[o.lang].code !== "en" && BY[o.lang].code !== "zh" && (path === "/app" || path === "/success") ? '<script src="/static/i18n-' + o.lang + '.js"><\/script>' : "") +
    '<script src="/static/app.js" defer><\/script></body></html>';
}

const ldApp = (o) => '<script type="application/ld+json">' + JSON.stringify({
  "@context": "https://schema.org", "@type": "WebApplication", name: "PixelSnap", url: o.origin + href(o, "/"),
  applicationCategory: "DesignApplication", operatingSystem: "Any (browser)", inLanguage: BY[o.lang].ld,
  offers: [{ "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free" }, { "@type": "Offer", price: "4", priceCurrency: "USD", name: "Pro (monthly)" }, { "@type": "Offer", price: "29", priceCurrency: "USD", name: "Pro (yearly)" }].concat(o.pass ? [{ "@type": "Offer", price: o.pass.price, priceCurrency: "USD", name: "Pro pass (" + o.pass.days + " days, one-time)" }] : []),
}) + "<\/script>";

// The visitor's own time zone is filled in by app.js (.reset-utc); without JS the UTC time stays.
const resetNote = (o) => '<span class="reset-utc" data-tpl="' + esc(t(o, "resets daily at {time} (your local time)", "每天 {time}（你的當地時間）重置")) + '">' + t(o, "resets daily at 00:00 UTC", "每天 00:00 UTC 重置") + "</span>";

// export formats shown in the tool: [id, label en, label zh, description en, description zh]; other languages come from ROWS
const FORMAT_OPTS = [
  [ "png", "PNG (default)", "PNG（預設）", "A PNG at the chosen upscale. Several images make a sprite sheet ZIP (Pro).", "依選定放大倍率輸出 PNG；選多張圖片則輸出精靈圖 ZIP（Pro）。" ],
  [ "svg", "SVG vector", "SVG 向量圖", "Crisp vector file: one path per colour, scales to any size without blur. Opens in browsers and vector editors such as Inkscape.", "清晰的向量檔：每種顏色一個路徑，放大到任何尺寸都不會模糊。可用瀏覽器或 Inkscape 等向量軟體開啟。" ],
  [ "indexed", "Indexed PNG, exact palette (×1)", "索引色 PNG（精確色盤，×1）", "PNG at the real pixel size (×1) with a colour table of your exact colours: up to 256, or 255 plus one transparent entry when the image has transparent pixels. The transparent entry comes last, so the other colours keep the order of the palette files. Every colour of the image is kept (near-identical shades are not merged). Editors that read indexed PNGs, such as Aseprite, keep the palette.", "以實際像素尺寸（×1）輸出、帶有精確色表的 PNG（最多 256 色；圖片有透明像素時為 255 色加 1 個透明項目）。透明項目放在最後，其餘顏色的順序與色盤檔一致。圖片中的每種顏色都會保留（不會合併相近色）。Aseprite 等支援索引色 PNG 的編輯器會保留這組色盤。" ],
  [ "palette", "Palette files (GPL, HEX, PAL)", "色盤檔（GPL、HEX、PAL）", "Your colours as .gpl (GIMP, Aseprite, Krita), .hex (one HEX per line) and .pal (JASC) in one ZIP. Fixed palettes keep their order; with an automatic palette, near-identical shades (colour difference ΔE below 3) are merged first.", "把你的顏色打包成 .gpl（GIMP、Aseprite、Krita）、.hex（每行一個 HEX）與 .pal（JASC）三種格式的 ZIP；固定調色盤保留原本順序，自動調色盤會先把幾乎相同的顏色（色差 ΔE 小於 3）合併。" ],
  [ "stitch", "Cross-stitch chart (PDF)", "十字繡圖紙（PDF）", "Printable A4 PDF: colour legend with symbols and stitch counts, a page map, then the chart in pages of up to 32 × 45 stitches with a heavy line every 10 stitches, plus finished sizes for 11, 14 and 18 count fabric. Colours are HEX/RGB, not thread brand numbers. With an automatic palette, near-identical shades are merged first. Up to 64 colours. The labels follow the site language.", "可列印的 A4 PDF：含符號與針數的色彩圖例、頁面對照圖，以及每頁最多 32×45 針的圖紙（每 10 針一條粗線），並列出 11、14、18 格布的成品尺寸。顏色以 HEX／RGB 標示，不對應線材品牌色號。自動調色盤會先合併幾乎相同的顏色。最多 64 色。PDF 內的文字會跟隨網站語言。" ],
  [ "bead", "Bead chart, 29 × 29 boards (PDF)", "拼豆圖紙，29×29 豆板（PDF）", "Printable A4 PDF: one page per 29 × 29 board with symbols and bead counts per colour, a board map and a total legend. Colours are HEX/RGB, not bead brand numbers. With an automatic palette, near-identical shades are merged first. Up to 64 colours. The labels follow the site language.", "可列印的 A4 PDF：每塊 29×29 豆板一頁，含符號與各色顆數，另附豆板對照圖與總圖例。顏色以 HEX／RGB 標示，不對應拼豆品牌色號。自動調色盤會先合併幾乎相同的顏色。最多 64 色。PDF 內的文字會跟隨網站語言。" ],
  [ "csv", "Colour list (CSV)", "色彩清單（CSV）", "Colour list as CSV: symbol, HEX, RGB, pixel count and share for every colour (with an automatic palette, near-identical shades are merged first).", "以 CSV 輸出色彩清單：每種顏色的符號、HEX、RGB、像素數與占比（自動調色盤會先合併幾乎相同的顏色）。" ]
]

function planTable(o) {
  const row = (a, b, c) => "<tr><td>" + a + "</td><td>" + b + "</td><td>" + c + "</td></tr>";
  return '<table class="cmp"><tr><th></th><th>' + t(o, "Free", "免費") + "</th><th>Pro</th></tr>" +
    row(t(o, "Exports per day", "每日匯出次數"), tf(o, "{n} per browser ({reset})", "{n} 次／每個瀏覽器（{reset}）", { n: o.freeDaily, reset: resetNote(o) }), t(o, "Unlimited", "無限")) +
    row(t(o, "Output width", "輸出寬度"), t(o, "up to 64 px", "最大 64 px"), t(o, "up to 256 px", "最大 256 px")) +
    row(t(o, "Export upscale", "放大倍率"), "×1–×4", "×1–×16") +
    row(t(o, "AI pixel art grid fix", "AI 像素圖網格修復"), t(o, "✔ (output up to 64 px)", "✔（輸出 64 px 以內）"), t(o, "✔ up to 256 px", "✔ 最大 256 px")) +
    row(t(o, "Palettes", "調色盤"), t(o, "Auto 8, PICO-8, Game Boy", "自動 8 色、PICO-8、Game Boy"), t(o, "All + custom HEX + auto 2–64 colours", "全部＋自訂 HEX＋自動 2–64 色")) +
    row(t(o, "Dithering", "抖色"), t(o, "None, Bayer", "無、Bayer"), "+ Floyd–Steinberg") +
    row(t(o, "Batch sprite sheet + Aseprite JSON + Godot .tres", "精靈圖批次＋Aseprite JSON＋Godot .tres"), "—", "✔") +
    row(t(o, "Export formats", "匯出格式"), "PNG", t(o, "PNG, SVG, indexed PNG, palette files (GPL/HEX/PAL), cross-stitch and bead chart PDF, colour list CSV", "PNG、SVG、索引色 PNG、色盤檔（GPL/HEX/PAL）、十字繡與拼豆圖紙 PDF、色彩清單 CSV")) + "</table>";
}

// Sample chart PDFs (real Pro exports of a small flower picture, see tools/make-samples.mjs) with a preview of the chart grid.
const SAMPLE_KINDS = {
  stitch: { file: "cross-stitch", link: ["Open the sample cross-stitch chart (PDF)", "開啟十字繡圖紙範例（PDF）"], alt: ["Cross-stitch chart sample: coloured cells with one symbol per colour and a heavy line every 10 stitches", "十字繡圖紙範例：彩色格子，每種顏色一個符號，每 10 針一條粗線"] },
  bead: { file: "bead", link: ["Open the sample bead chart (PDF)", "開啟拼豆圖紙範例（PDF）"], alt: ["Bead chart sample: a 29 × 29 board with coloured cells, one symbol per colour and a heavy line every 10 beads", "拼豆圖紙範例：一塊 29×29 豆板，彩色格子，每種顏色一個符號，每 10 顆一條粗線"] },
};
function sampleBlock(o, kinds) {
  return '<section class="sample"><h2>' + t(o, "Sample charts", "圖紙範例") + "</h2><p>" +
    t(o, "Real exports from PixelSnap Pro, made from a small flower picture (29 × 29 px). Each PDF has a colour legend with symbols and counts, followed by the chart with a heavy line every 10 cells.", "以下是 PixelSnap Pro 實際匯出的 PDF，由一張小花圖片（29 × 29 px）製成。每份 PDF 都有含符號與數量的顏色圖例，接著是每 10 格一條粗線的圖紙。") + "</p>" +
    '<div class="samples">' + kinds.map((k) => { const d = SAMPLE_KINDS[k], pdf = "/samples/" + d.file + "-chart-sample-" + o.lang + ".pdf";
      return '<figure><a href="' + pdf + '"><img src="/static/sample-' + k + '.png" width="837" height="689" loading="lazy" alt="' + esc(t(o, d.alt[0], d.alt[1])) + '"></a><figcaption><a href="' + pdf + '">' + t(o, d.link[0], d.link[1]) + "</a></figcaption></figure>"; }).join("") + "</div></section>";
}

const HOME_GUIDES = {
  en: ["image-to-pixel-art", "pixel-art-converter-for-sprites", "image-to-8-bit", "photo-to-cross-stitch-pixel-pattern", "photo-to-pixel-art-minecraft", "midjourney-pixel-art-fix", "pico-8-palette-converter", "sprite-sheet-maker", "godot-4-spriteframes-import"],
  zh: ["image-to-pixel-art", "png-to-pixel-art-32x32", "photo-to-cross-stitch-pixel-pattern", "photo-to-pixel-art-minecraft", "image-to-8-bit", "pico-8-palette-converter", "sprite-sheet-maker", "godot-4-spriteframes-import"],
  _: ["image-to-pixel-art", "photo-to-cross-stitch-pixel-pattern", "photo-to-perler-bead-pattern", "photo-to-pixel-art-minecraft", "image-to-8-bit"],
};
const homeGuides = (o) => (HOME_GUIDES[o.lang] || HOME_GUIDES._).filter((s) => GUIDES[s] && GUIDES[s][o.lang]);

function home(o) {
  return layout(o, "/", t(o, "PixelSnap – Fix AI Pixel Art, Convert Images, Export Sprite Sheets", "PixelSnap｜AI 像素圖修復、圖片轉像素圖、精靈圖匯出"),
    t(o, "Snap AI 'fake' pixel art back onto a clean grid, lock it to a palette (PICO-8, Game Boy, NES) and export Godot 4 and Aseprite sprite sheets. Runs in your browser.",
      "把 AI 生成的「假像素圖」吸附回乾淨網格、套用固定調色盤（PICO-8、Game Boy、NES、Endesga 32），並匯出附 Aseprite JSON 與 Godot 4 SpriteFrames 的精靈圖。瀏覽器內處理，不上傳。"),
    '<section class="hero"><h1>' + t(o, 'Turn AI "pixel art" into <span class="hl">real, game-ready</span> pixel art', '把 AI「像素風」圖片變成<span class="hl">真正能放進遊戲</span>的像素素材') + "</h1>" +
    "<p>" + t(o, "PixelSnap finds the real pixel grid in AI images (cells that are 12.6 px wide, drifting, JPEG-noisy), rebuilds the image one colour per cell, locks it to a palette and packs animation frames into a sprite sheet your engine can load.",
      "PixelSnap 會找出 AI 圖裡真正的像素格（例如寬 12.6 px、位置飄移、帶 JPEG 雜訊），每格只留一個顏色、統一調色盤，再把動畫影格排成引擎能讀的精靈圖。") + "</p>" +
    '<p><a class="btn" href="' + href(o, "/app") + '">' + t(o, "Try it free", "免費開始轉換") + '</a> <a class="btn ghost" href="' + href(o, "/pricing") + '">' + t(o, "See Pro", "看 Pro 功能") + "</a></p></section>" +
    '<section class="grid3">' +
    "<div class=card><h3>🧩 " + t(o, "AI pixel art grid fix", "AI 像素圖網格修復") + "</h3><p>" + t(o, "Detects the true cell size and phase on both axes, snaps every grid line to the nearest real edge, and keeps the dominant colour of each cell instead of a muddy average.", "自動偵測兩個方向真正的格子大小與位置，把每條格線吸附到實際邊緣，每格取主色而不是平均色，邊緣不會變髒。") + "</p></div>" +
    "<div class=card><h3>🎨 " + t(o, "Palette lock", "限定調色盤") + "</h3><p>" + t(o, "PICO-8, Game Boy, NES, CGA, Endesga 32, your own HEX list, or a deterministic auto palette (same image = same colours every time).", "PICO-8、Game Boy、NES、CGA、Endesga 32、自訂 HEX，或固定結果的自動調色盤（同一張圖每次顏色一樣）。") + "</p></div>" +
    "<div class=card><h3>🗂️ " + t(o, "Sprite sheets for your engine", "可直接匯入引擎的精靈圖") + "</h3><p>" + t(o, "Batch-convert frames with one shared palette, optional padding and trim, and download a ZIP with the PNG, an Aseprite-format JSON (Phaser, Godot/Unity importers), a Godot 4 SpriteFrames .tres and Unity Sprite Editor slice settings.", "多張影格共用同一組調色盤，可設定 padding 與裁切透明邊，下載 ZIP：PNG、Aseprite 格式 JSON（Phaser 及 Godot／Unity 匯入外掛可讀）、Godot 4 SpriteFrames .tres，以及 Unity Sprite Editor 切圖設定。") + " " + link(o, "/sprite-sheet-export", t(o, "How to import", "匯入說明")) + "</p></div>" +
        "<div class=card><h3>✏️ " + t(o, "Pixel editor for touch-ups", "像素編輯器，手動修瑕疵") + "</h3><p>" + t(o, "Converted pixel art sometimes has stray pixels. Open the pixel editor to fix them by hand: pencil, eraser, fill, eyedropper, line, rectangle and pan, with mirror drawing, undo and redo, zoom and a pixel grid. Your edits go into the preview and every export.", "轉出來的像素圖有時會有雜點或斷線。打開像素編輯器就能手動修正：鉛筆、橡皮擦、油漆桶、滴管、直線、矩形和移動，支援鏡像繪製，可復原、重做、縮放並顯示像素格線。編輯結果會用在預覽和所有匯出格式。") + "</p></div>" +
"</section>" +
    '<section class="card"><h2>' + t(o, "Guides", "教學") + '</h2><ul class="rel">' +
    homeGuides(o).map((s) => '<li><a href="' + href(o, "/" + s) + '">' + GUIDES[s][o.lang].h + "</a></li>").join("") +
    '</ul><p><a href="' + href(o, "/guides") + '">' + t(o, "All guides", "所有教學") + "</a></p></section>" +
    '<section class="card"><h2>' + t(o, "Free vs Pro", "免費版 vs Pro") + "</h2>" + planTable(o) + "</section>" +
    '<section class="card"><h2>' + t(o, "Who makes PixelSnap", "誰在做 PixelSnap") + "</h2><p>" + t(o, "PixelSnap is made and supported by an independent developer in Taiwan. No ads, no tracking cookies, no sign-up: your images stay in your browser. Questions or problems? Write to the address in the footer.", "PixelSnap 由台灣的獨立開發者製作與維護。沒有廣告、沒有追蹤 Cookie、不用註冊，圖片只留在你的瀏覽器裡。有問題請寫信到頁尾的信箱。") + "</p></section>" +
    '<section class="card faq"><h2>' + t(o, "FAQ", "常見問題") + "</h2>" +
    "<h3>" + t(o, "Are my images uploaded?", "圖片會被上傳嗎？") + "</h3><p>" + t(o, "No. All image processing happens in your browser. The server only counts exports (with irreversible hashes).", "不會。所有影像處理都在瀏覽器裡完成，伺服器只記錄匯出次數（不可還原的雜湊值）。") + "</p>" +
    "<h3>" + t(o, "Can I use the output commercially?", "轉出來的圖可以商用嗎？") + "</h3><p>" + t(o, "Yes, the output is yours, provided you have the rights to the input image.", "可以，輸出屬於你（前提是原圖你有權使用）。") + "</p>" +
    "<h3>" + t(o, "Which engines can read the export?", "匯出檔哪些引擎能用？") + "</h3><p>" + t(o, "Godot 4 loads the .tres SpriteFrames directly. The JSON uses Aseprite's array format, which Phaser and many Godot/Unity importer plugins read. Unity has no built-in JSON importer, so we give you the exact Sprite Editor grid-slice settings instead.", "Godot 4 可直接載入 .tres SpriteFrames。JSON 採 Aseprite 陣列格式，Phaser 與許多 Godot／Unity 匯入外掛都能讀。Unity 本身沒有內建 JSON 匯入，所以我們附上 Sprite Editor 的切圖設定。") + "</p>" +
    "<h3>" + t(o, "Can I fix pixels by hand after converting?", "轉換後可以手動修正像素嗎？") + "</h3><p>" + t(o, "Yes. After converting, click Edit pixels under the result to open the pixel editor. It is free for everyone and works on phones and computers. Editing does not use up exports; downloading still follows the free and Pro export rules.", "可以。轉換後點結果下方的「編輯像素」就能打開像素編輯器。所有人都能免費使用，手機和電腦都可以。編輯不會扣匯出次數，下載時仍照免費版和 Pro 的匯出規則計算。") + "</p></section>",
    ldApp(o));
}

function app(o) {
  return layout(o, "/app", t(o, "Image to Pixel Art & AI Pixel Art Fixer, Online | PixelSnap", "線上圖片轉像素圖、AI 像素圖修復工具｜PixelSnap"),
    t(o, "Upload an image, pick pixel width, palette and dithering, preview instantly and export PNG or a sprite sheet ZIP. Includes AI pixel art grid repair.", "上傳圖片，選擇像素寬度、調色盤與抖色，即時預覽並匯出 PNG 或精靈圖 ZIP，含 AI 像素圖網格修復。"), '<h1 class="sr">' + t(o, "Image to pixel art", "圖片轉像素圖") + '</h1><div class="app">' +
    '<aside class="panel">' +
    '<div class="plan" id="plan">' + t(o, "Loading plan…", "讀取方案中…") + "</div>" +
    '<label class="drop" id="drop"><input type="file" id="file" accept="image/*" multiple><span>' + t(o, "Click to choose images, drop them here, or paste (Ctrl+V)", "點此選擇圖片、拖曳進來，或 Ctrl+V 貼上") + "<br><small>" + t(o, "Several files = sprite sheet batch (Pro)", "選多張＝精靈圖批次（Pro）") + "</small></span></label>" +
    '<label><input type="checkbox" id="gridfix"> ' + t(o, "AI pixel art grid fix", "AI 像素圖網格修復") + "</label>" +
    '<p class="hint" id="gridinfo"></p>' +
    sliderControl(o, "width", "widthWrap", "Pixel width", "像素寬度", "wv", 8, 256, 48, " px").replace(/<\/div>$/, '<div class="ps-presets" id="widthPresets" role="group" aria-label="' + esc(t(o, "Canvas size presets", "畫布尺寸快捷選擇")) + '"><span class="ps-presets-label">' + t(o, "Canvas size presets", "畫布尺寸快捷選擇") + '</span>' + [16, 32, 48, 64].map(function (n) { return '<button type="button" class="ps-preset" data-width="' + n + '" data-h="' + n + '">' + n + '</button>'; }).join("") +
      '<span class="ps-presets-label">' + t(o, "Game sizes", "遊戲尺寸") + '</span>' +
      [[32, 64], [64, 64], [64, 96], [64, 80], [32, 8], [36, 36], [32, 16], [64, 8], [128, 128]].map(function (z) { return '<button type="button" class="ps-preset" data-width="' + z[0] + '" data-h="' + z[1] + '">' + (z[0] === z[1] ? z[0] : z[0] + "×" + z[1]) + (z[0] > 64 ? " · Pro" : "") + '</button>'; }).join("") + '</div></div>') +
    sliderControl(o, "height", "heightWrap", "Pixel height", "像素高度", "hv", 8, 512, 48, " px") +
    '<label class="ps-lock"><input type="checkbox" id="lockAspect" checked> ' + t(o, "Lock aspect ratio", "鎖定長寬比") + '</label>' +
    '<p class="hint" id="lockHint">' + t(o, "Locked: the height follows the proportions of your image, as before. Unlock it to set the pixel width and height separately, for example 32×64 or 64×96.", "鎖定時，高度和以前一樣依原圖比例決定。解除鎖定後，可以分別設定像素寬度和高度，例如 32×64 或 64×96。") + '</p>' +
    '<div class="ps-sizeopts" id="sizeOpts">' +
    '<label>' + t(o, "How the image fits the canvas", "圖片如何放進畫布") + '<select id="fitMode" disabled>' +
    '<option value="contain">' + t(o, "Fit: keep proportions, transparent padding", "完整放入：保持比例，透明留白") + '</option>' +
    '<option value="stretch">' + t(o, "Stretch: fill exactly, proportions may change", "拉伸：完全填滿，比例可能改變") + '</option>' +
    '<option value="cover">' + t(o, "Crop: keep proportions, fill and cut the overflow", "裁切：保持比例，填滿並裁掉超出的部分") + '</option></select></label>' +
    '<label>' + t(o, "Position", "位置") + '<select id="anchorMode" disabled>' +
    '<option value="center">' + t(o, "Center", "置中") + '</option>' +
    '<option value="bottom">' + t(o, "Bottom center (feet on the bottom edge)", "底部置中（腳底貼齊底邊）") + '</option></select></label>' +
    '<p class="hint" id="unityHint">' + t(o, "Bottom center is for standing sprites in Unity: set Pivot to Bottom. For 32 px tiles, use PPU 32, export at ×1 and use Point filter.", "底部置中適合 Unity 裡站立的角色或物件：把 Pivot 設為 Bottom。使用 32 px 地磚時，PPU 設為 32，以 ×1 匯出，並使用 Point 濾鏡。") + '</p>' +
    '<label>' + t(o, "Resampling", "重新取樣") + '<select id="resample" aria-describedby="resampleHint">' +
    '<option value="average">' + t(o, "Average (smooth, for photos)", "平均（較柔和，適合照片）") + '</option>' +
    '<option value="nearest">' + t(o, "Nearest neighbor (keeps sharp pixels)", "最近鄰（保留清晰像素）") + '</option></select></label>' +
    '<p class="hint" id="resampleHint">' + t(o, "Nearest neighbor copies existing colours without blending. It also works without the AI pixel art grid fix.", "最近鄰會直接複製原有顏色，不會混色。不開啟 AI 像素圖網格修復也能使用。") + '</p>' +
    '</div>' +
    "<label>" + t(o, "Palette", "調色盤") + '<select id="palette">' +
    '<option value="auto8">' + t(o, "Auto 8 colours", "自動 8 色") + '</option><option value="pico8">PICO-8 (16)</option><option value="gameboy">' + t(o, "Game Boy (4)", "Game Boy (4)") + '</option>' +
    '<option value="nes">NES (55) · Pro</option><option value="endesga32">Endesga 32 · Pro</option><option value="cga">CGA (16) · Pro</option>' +
    '<option value="autoN">' + t(o, "Auto N colours", "自動 N 色") + ' · Pro</option><option value="custom">' + t(o, "Custom HEX", "自訂 HEX") + ' · Pro</option><option value="none">' + t(o, "Unlimited colours", "不限色") + " · Pro</option></select></label>" +
    sliderControl(o, "ncol", "ncolWrap", "Colours", "自動色數", "nv", 2, 64, 16, "") +
    '<label id="customWrap" hidden>' + t(o, "Custom palette (HEX, separated by spaces or commas)", "自訂色票（HEX，以空白或逗號分隔）") + '<textarea id="custom" rows="3" placeholder="#000000 #ffffff #ff004d"></textarea></label>' +
    "<label>" + t(o, "Dithering", "抖色") + '<select id="dither"><option value="none">' + t(o, "None", "無") + '</option><option value="bayer">Bayer 4×4</option><option value="floyd">Floyd–Steinberg · Pro</option></select></label>' +
    '<label><input type="checkbox" id="outline"> ' + t(o, "Outline (transparent background)", "外框描邊（透明背景時）") + "</label>" +
    sliderControl(o, "scale", "", "Export upscale", "匯出放大", "sv", 1, 16, 1, "").replace(/<\/div>$/, '<div class="ps-presets" id="scalePresets" role="group" aria-label="' + esc(t(o, "Export size", "匯出尺寸")) + '"><span class="ps-presets-label">' + t(o, "Export size", "匯出尺寸") + '</span>' +
      '<button type="button" class="ps-preset" data-scale="1">' + t(o, "×1 original size", "×1 原始大小") + '</button>' +
      [2, 4, 8].map(function (n) { return '<button type="button" class="ps-preset" data-scale="' + n + '">×' + n + (n > 4 ? " · Pro" : "") + '</button>'; }).join("") + '</div>' +
      '<small class="hint" id="scaleNote">' + t(o, "×1 keeps the real pixel size, for example 32×32. Larger sizes use nearest-neighbor scaling, so pixels stay sharp.", "×1 維持原始像素尺寸，例如 32×32。放大時使用最近鄰縮放，像素不會變模糊。") + '</small></div>') +
    '<fieldset class="ps-bg" id="bgBox"><legend>' + t(o, "Remove background", "去除背景") + '</legend>' +
    '<label><input type="checkbox" id="bgRemove"> ' + t(o, "Make the background transparent", "把背景變成透明") + '</label>' +
    '<p class="hint">' + t(o, "The checkerboard behind the preview is only a display backdrop. It is never saved into the PNG. Transparent pixels stay transparent.", "預覽後面的棋盤格只是顯示用的底圖，不會存進 PNG。透明的像素會保持透明。") + '</p>' +
    '<div id="bgOpts" hidden>' +
    '<label>' + t(o, "Removal mode", "去除方式") + '<select id="bgMode"><option value="flood">' + t(o, "From the edges (flood fill)", "從邊緣開始（泛洪填色）") + '</option><option value="all">' + t(o, "Every pixel of that colour", "所有相同顏色的像素") + '</option></select></label>' +
    '<div class="ps-bg-color"><label for="bgColor">' + t(o, "Background colour", "背景顏色") + '</label> <input type="color" id="bgColor" value="#f0f0f0"> ' +
    '<button type="button" class="btn small" id="bgAuto">' + t(o, "Auto-detect from corners", "從四角自動偵測") + '</button> ' +
    '<button type="button" class="btn small ghost" id="bgPick">' + t(o, "Pick from image", "從圖片取色") + '</button></div>' +
    '<p class="hint" id="bgPickHint" hidden>' + t(o, "Click the original image to pick the background colour.", "點一下原圖，選取背景顏色。") + '</p>' +
    '<label class="ps-bg-tol" for="bgTol">' + t(o, "Removal strength (tolerance, 0–100)", "去背強度（容許度，0–100）") + ' <output id="bgTolV">32</output><input type="range" id="bgTol" min="0" max="100" step="1" value="32"></label>' +
    '<p class="hint">' + t(o, "Higher strength removes more pixels that are close to the background colour. The preview updates while you drag.", "強度越高，越多接近背景顏色的像素會被去掉。拖曳時預覽會即時更新。") + '</p>' +
    '<label class="ps-bg-tol" for="bgHalo">' + t(o, "Halo cleanup strength (0 = off)", "毛邊清除強度（0＝關閉）") + ' <output id="bgHaloV">0</output><input type="range" id="bgHalo" min="0" max="100" step="1" value="0"></label>' +
    '<p class="hint">' + t(o, "Removes light gray fringe pixels and edge pixels close to the background colour. Beige and coloured parts of the figure are protected.", "清除淺灰色毛邊，以及接近背景顏色的邊緣像素。人物身上的米色和彩色部分會保留。") + '</p>' +
    '<p class="hint" id="bgHaloNote">' + t(o, "0 = off. 100 = strong cleanup, the same as the previous halo removal option.", "0＝關閉。100＝強力清除，與以前開啟毛邊清除的效果相同。") + '</p>' +
    '<label class="ps-bg-tol" for="bgShrink">' + t(o, "Edge shrink (px)", "邊緣內縮（px）") + ' <output id="bgShrinkV">0</output><input type="range" id="bgShrink" min="0" max="2" step="1" value="0"></label>' +
    '<label><input type="checkbox" id="bgAlphaOn"> ' + t(o, "Alpha threshold: make semi-transparent pixels fully transparent or fully opaque", "透明度門檻：把半透明像素變成完全透明或完全不透明") + '</label>' +
    '<label class="ps-bg-tol" for="bgAlpha" id="bgAlphaWrap" hidden>' + t(o, "Alpha threshold", "透明度門檻") + ' <output id="bgAlphaV">128</output><input type="range" id="bgAlpha" min="1" max="255" step="1" value="128"></label>' +
    '</div></fieldset>' +
    '<fieldset id="sheetOpts" hidden><legend>' + t(o, "Sprite sheet", "精靈圖") + "</legend>" +
    "<label>" + t(o, "Padding between frames", "影格間距 padding") + '<select id="padding"><option value="0">0 px</option><option value="1">1 px</option><option value="2" selected>2 px</option><option value="4">4 px</option></select></label>' +
    '<label><input type="checkbox" id="trim" checked aria-describedby="trimHint"> ' + t(o, "Trim shared transparent border", "裁掉所有影格共同的透明邊") + "</label>" +
    '<p class="hint" id="trimHint">' + t(o, "Trimming removes transparent borders shared by all frames, including padding added by Fit. It turns off automatically for Fit so frames keep their size and anchor position.", "裁剪會移除所有影格共同的透明邊界，包括「完整放入」加上的留白。使用「完整放入」時會自動關閉裁剪，讓每個影格保留原本的尺寸和對齊位置。") + '</p>' +
    '<label>' + t(o, "Animation FPS (Godot / Aseprite JSON)", "動畫 FPS（Godot／Aseprite JSON）") + '<input type="number" id="fps" min="1" max="60" value="10"></label></fieldset>' +
    "<label>" + t(o, "Export format", "匯出格式") + '<select id="format">' + FORMAT_OPTS.map((f) => '<option value="' + f[0] + '" data-desc="' + esc(t(o, f[3], f[4])) + '">' + t(o, f[1], f[2]) + (f[0] === "png" ? "" : " · Pro") + "</option>").join("") + "</select></label>" +
    '<p class="hint"><span id="fmtHint"></span> <a id="fmtUp" href="' + href(o, "/pricing") + '" hidden>' + t(o, "Included with Pro · see pricing", "Pro 專屬功能・查看定價") + "</a></p>" +
    '<p class="hint ps-outsize" id="outSize" role="status"></p>' +
    '<button class="btn" id="export" disabled>' + t(o, "Export PNG", "匯出 PNG") + "</button>" +
    '<p class="msg" id="msg" role="status"></p>' +
    "<details><summary>" + t(o, "Enter Pro license key", "輸入 Pro 授權碼") + '</summary><input id="lic" aria-label="' + t(o, "License key", "授權碼") + '" placeholder="' + t(o, "License key", "授權碼") + '" autocomplete="off"><button class="btn small" id="act">' + t(o, "Activate", "啟用") + '</button> <button class="btn small ghost" id="deact">' + t(o, "Remove", "移除") + "</button>" +
    '<p class="hint">' + link(o, "/license", t(o, "Lost your key or want to cancel?", "找不到授權碼或想取消訂閱？")) + "</p></details>" +
    "</aside>" +
    '<section class="stage"><div class="view"><h2>' + t(o, "Original", "原圖") + '</h2><canvas id="src"></canvas></div><div class="view"><h2>' + t(o, "Pixel result", "像素結果") + ' <small id="dim"></small></h2><p class="wmhint" id="wmHint" role="status" hidden></p><canvas id="out"></canvas></div>' +
    '<div id="frames" class="frames"></div></section></div>');
}

// Pro pass (one-time, short, no renewal): only rendered when the worker has it switched on (o.pass = { url, days, price }).
function passCard(o) {
  const p = o.pass, v = { days: p.days };
  return '<div class="card price" id="pass"><h2>' + tf(o, "Pro pass · {days} days", "Pro 通行證・{days} 天", v) + '</h2><p class="amt">US$' + esc(p.price) + '<small class="once">' + t(o, "one-time", "一次付清") + "</small></p><ul><li>" +
    tf(o, "Everything in Pro for {days} days", "{days} 天內可使用 Pro 全部功能", v) + "</li><li>" + t(o, "Pay once: no subscription, no renewal", "付一次就好：不是訂閱，不會續約") + "</li><li>" +
    tf(o, "Starts the moment you pay and ends {days} days later", "付款當下開始計算，{days} 天後結束", v) + "</li><li>" + t(o, "Includes cross-stitch & bead chart PDFs and colour CSV", "包含十字繡與拼豆圖紙 PDF、色彩 CSV") + "</li></ul>" +
    '<a class="btn buy" data-plan="pass" href="' + esc(p.url) + '" rel="noopener">' + tf(o, "Get a {days}-day pass", "購買 {days} 日通行證", v) + "</a></div>";
}
function pricing(o) {
  const c = o.checkout || {};
  const btn = (plan, label) => c.provider && c[plan]
    ? (c.provider === "polar" ? '<a class="btn buy" data-plan="' + plan + '" href="' + esc(c[plan]) + '" rel="noopener">' + label + "</a>" : '<button class="btn buy" data-plan="' + plan + '">' + label + "</button>")
    : '<button class="btn" disabled>' + t(o, "Coming soon", "即將開放") + "</button>";
  const pv = o.pass ? { days: o.pass.days, price: o.pass.price } : {};
  return layout(o, "/pricing", t(o, "Pricing – PixelSnap Pro", "定價｜PixelSnap Pro"),
    tf(o, "PixelSnap is free for {n} exports a day. Pro is US$4/month or US$29/year: unlimited exports, 256 px, every palette, sprite sheet batch with Godot and Aseprite export.", "PixelSnap 免費版每日 {n} 次匯出；Pro 月繳 US$4 或年繳 US$29：無限匯出、256 px、全部調色盤、精靈圖批次與 Godot／Aseprite 匯出。", { n: o.freeDaily }) +
      (o.pass ? " " + tf(o, "Or a {days}-day Pro pass for US${price}, no subscription.", "也可以買 {days} 日 Pro 通行證 US${price}，不用訂閱。", pv) : ""),
    "<h1>" + t(o, "Pricing", "定價") + '</h1><div class="grid3' + (o.pass ? " grid4" : "") + '">' +
    '<div class="card price"><h2>' + t(o, "Free", "免費") + '</h2><p class="amt">US$0</p><ul><li>' + tf(o, "{n} exports a day per browser", "{n} 次匯出／每日每個瀏覽器", { n: o.freeDaily }) + "</li><li>" + resetNote(o) + "</li><li>" + t(o, "AI grid fix, up to 64 px, ×4", "AI 網格修復、最大 64 px、×4") + "</li><li>" + t(o, "Auto 8, PICO-8, Game Boy, Bayer", "自動 8 色、PICO-8、Game Boy、Bayer") + '</li></ul><a class="btn ghost" href="' + href(o, "/app") + '">' + t(o, "Start", "開始使用") + "</a></div>" +
    '<div class="card price hot" id="monthly"><h2>' + t(o, "Pro monthly", "Pro 月繳") + '</h2><p class="amt">US$4<small>' + t(o, "/month", "/月") + "</small></p><ul><li>" + t(o, "Unlimited exports", "無限匯出") + "</li><li>" + t(o, "Up to 256 px, ×16", "最大 256 px、×16") + "</li><li>" + t(o, "Every palette + custom HEX + auto 64", "全部調色盤＋自訂 HEX＋自動 64 色") + "</li><li>Floyd–Steinberg</li><li>" + t(o, "Sprite sheet batch: PNG + Aseprite JSON + Godot .tres + Unity slice settings", "精靈圖批次：PNG＋Aseprite JSON＋Godot .tres＋Unity 切圖設定") + "</li><li>" + t(o, "SVG, indexed PNG, palette files, stitch and bead chart PDF, colour CSV", "SVG、索引色 PNG、色盤檔、十字繡與拼豆圖紙 PDF、色彩 CSV") + "</li></ul>" + btn("monthly", t(o, "Subscribe monthly", "訂閱月繳")) + "</div>" +
    '<div class="card price"><h2>' + t(o, "Pro yearly", "Pro 年繳") + '</h2><p class="amt">US$29<small>' + t(o, "/year", "/年") + "</small></p><ul><li>" + t(o, "Everything in Pro", "Pro 全部功能") + "</li><li>" + t(o, "Save about 40%", "約省 40%") + "</li></ul>" + btn("yearly", t(o, "Subscribe yearly", "訂閱年繳")) + "</div>" + (o.pass ? passCard(o) : "") + "</div>" +
    (c.provider ? "" : '<p class="notice">' + t(o, "Checkout is not open yet. Everyone can use the free plan in the meantime.", "付款功能即將開放。目前所有人都可以使用免費版功能。") + "</p>") +
    '<div class="card">' + sampleBlock(o, ["stitch", "bead"]) + "</div>" +
    '<section class="card faq"><h2>' + t(o, "Billing FAQ", "付款常見問題") + "</h2>" +
    "<h3>" + t(o, "How do I get my license key?", "怎麼拿到授權碼？") + "</h3><p>" + t(o, "After paying you land on a PixelSnap confirmation page and Polar e-mails your license key to the address you paid with (usually within a minute; check spam). The key is also in the Polar customer portal under Benefits. Paste it under “Enter Pro license key” in the tool. One key works on your own devices.", "付款後會回到 PixelSnap 的確認頁，並由 Polar 把授權碼寄到你付款時填的信箱（通常一分鐘內，請也看垃圾信件匣）。授權碼也可在 Polar 客戶入口的「權益」找到。在工具的「輸入 Pro 授權碼」貼上即可，同一組可用在你自己的裝置。") + "</p>" +
    (o.pass ? "<h3>" + t(o, "What is the Pro pass?", "什麼是 Pro 通行證？") + "</h3><p>" + tf(o, "A one-time payment of US${price} that unlocks everything in Pro for {days} days, for example to make a cross-stitch or bead chart. It does not renew and there is nothing to cancel. The clock starts when your payment completes, not when you first paste the key, so buy it when your picture is ready. If you want Pro for longer than a few days, the monthly plan is better value. Buying a second pass does not add days: each pass is a separate key with its own {days} days from its own payment.", "一次付清 US${price}，{days} 天內可使用 Pro 的全部功能，例如製作十字繡或拼豆圖紙。不會自動續約，也沒有需要取消的訂閱。時間從付款完成那一刻開始算，而不是第一次貼上授權碼的時候，所以請等圖片調整好再購買。如果要用超過幾天，月繳方案比較划算。再買一次通行證不會累加天數：每張通行證都是獨立的授權碼，各自從自己的付款時間起算 {days} 天。", pv) + "</p>" : "") +
    "<h3>" + t(o, "Lost the key, or want to cancel?", "授權碼不見了，或想取消？") + '</h3><p>' + link(o, "/license", t(o, "See the lost key & cancellation page", "請看找回授權碼與取消訂閱說明")) + ". " + t(o, "After cancelling, Pro keeps working until the end of the paid period.", "取消後，已付費期間結束前仍可使用 Pro。") + "</p>" +
    "<h3>" + t(o, "Who bills me?", "誰向我收款？") + "</h3><p>" + t(o, "Polar (polar.sh) is the merchant of record: it charges your card, issues the receipt, handles sales tax/VAT and hosts the customer portal. PixelSnap never sees your card details.", "由 Polar（polar.sh）擔任代收金流：向你的卡片收款、開立收據、處理營業稅／VAT，並提供客戶入口。PixelSnap 看不到你的卡片資料。") + "</p>" +
    "<h3>" + t(o, "Refunds", "退款") + "</h3><p>" + tf(o, "Subscriptions: full refund within 7 days of your first purchase. Yearly plans: also within 7 days of a renewal charge. E-mail us from the address you paid with. See the {terms}.", "訂閱：首次購買 7 天內可申請全額退款；年繳方案在每次續訂扣款後 7 天內也可申請全額退款。請用付款時的 e-mail 寫信給我們。詳見{terms}。", { terms: link(o, "/terms", t(o, "Terms", "服務條款")) }) + (o.pass ? " " + t(o, "Pro pass: full refund within 7 days of purchase if the key was never activated in PixelSnap, or if it does not work as described. A pass whose key has been activated is not refundable. This does not affect your rights under consumer law.", "Pro 通行證：購買後 7 天內，若授權碼從未在 PixelSnap 啟用過，或無法依說明運作，可申請全額退款。授權碼已啟用的通行證不退款。此規定不影響你依消費者保護法令享有的權利。") : "") + "</p></section>");
}

function sliderControl(o, id, wrap, en, zh, display, min, max, value, unit) {
  const name = t(o, en, zh);
  const fill = (s) => s.replaceAll("{min}", String(min)).replaceAll("{max}", String(max));
  const rangeError = fill(t(o, "Enter a whole number from {min} to {max}.", "請輸入 {min} 到 {max} 之間的整數。"));
  const integerError = fill(t(o, "Enter a whole number only, from {min} to {max}.", "只能輸入整數，範圍為 {min} 到 {max}。"));
  const hint = fill(t(o, "Enter a whole number ({min}–{max}).", "請輸入整數（{min}–{max}）。"));
  const manual = t(o, "{name}: enter a value", "{name}：手動輸入").replace("{name}", name);
  return '<div class="slider-control"' + (wrap ? ' id="' + wrap + '"' : "") + (id === "ncol" ? " hidden" : "") + '>' +
    '<div class="slider-heading"><label for="' + id + '">' + name + '</label><span class="manual-value">' +
    (id === "scale" ? '<span aria-hidden="true">×</span>' : "") +
    '<input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" id="' + id + 'Input" value="' + value + '" aria-label="' + esc(manual) + '" aria-describedby="' + id + 'Hint ' + id + 'Error" aria-invalid="false" data-range-error="' + esc(rangeError) + '" data-integer-error="' + esc(integerError) + '">' +
    (unit ? '<span aria-hidden="true">' + unit.trim() + '</span>' : "") + '</span></div>' +
    '<b id="' + display + '" hidden>' + value + '</b>' +
    '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="1" value="' + value + '">' +
    '<small class="hint" id="' + id + 'Hint">' + esc(hint) + '</small>' +
    '<small class="manual-error" id="' + id + 'Error" role="alert" hidden></small></div>';
}

function success(o) {
  const polar = (o.checkout || {}).provider === "polar";
  const portal = (o.manage || {}).url;
  const portalLink = portal ? ' <a href="' + esc(portal) + '" rel="noopener">' + t(o, "Open the customer portal", "開啟客戶入口") + "</a>" : "";
  const body = polar
    ? '<p id="claimMsg">' + t(o, "Payment received. Polar is e-mailing your PixelSnap Pro license key to the address you paid with; it usually arrives within a minute (check spam, sender: Polar).", "付款完成。Polar 會把 PixelSnap Pro 授權碼寄到你付款時填的信箱，通常一分鐘內送達（請也看垃圾信件匣，寄件者 Polar）。") + "</p>" +
      "<ol><li>" + t(o, "Copy the key from that e-mail.", "從那封信複製授權碼。") + "</li><li>" + t(o, "Open the tool, expand “Enter Pro license key”, paste it and press Activate.", "回到工具，展開「輸入 Pro 授權碼」，貼上後按「啟用」。") + "</li></ol>" +
      "<p>" + t(o, "No e-mail? Sign in to the customer portal with the e-mail you paid with (you get a one-time sign-in code) and open Benefits to copy the key.", "沒收到信？用付款時的信箱登入客戶入口（會寄一次性登入碼），在「權益」裡就能複製授權碼。") + portalLink + "</p>"
    : '<p id="claimMsg">' + t(o, "Fetching your license key… (the payment notification can take up to a minute)", "正在取得你的授權碼…（付款通知可能需要幾秒到一分鐘）") + '</p><p><code id="claimKey"></code></p>';
  const passNote = o.passSuccess ? '<p class="notice" id="passNote">' + tf(o, "This is a Pro pass: it started when your payment completed and runs for {days} days. It does not renew, so there is nothing to cancel.", "這是 Pro 通行證：從付款完成那一刻起算，可用 {days} 天。不會自動續約，所以不用取消。", { days: o.passSuccess }) + "</p>" : "";
  return layout(o, "/success", t(o, "Payment complete – PixelSnap", "付款完成｜PixelSnap"), t(o, "Get your PixelSnap Pro license key.", "取得 PixelSnap Pro 授權碼。"),
    '<section class="card prose"><h1>' + t(o, "Thanks for buying PixelSnap Pro", "感謝購買 PixelSnap Pro") + "</h1>" + passNote + body +
    '<p><a class="btn" href="' + href(o, "/app") + '">' + t(o, "Open the tool", "開始使用") + '</a> ' + link(o, "/license", o.passSuccess ? t(o, "Lost key", "找回授權碼") : t(o, "Lost key / cancel", "找回授權碼／取消訂閱")) + "</p></section>",
    '<meta name="robots" content="noindex">');
}

function guide(o) {
  if (o.lang !== "zh") return layout(o, "/ai-pixel-art-fix", "How to Fix AI-Generated Pixel Art (Blurry, Off-Grid) | PixelSnap",
    "Why AI pixel art from Midjourney, GPT or Stable Diffusion looks wrong in a game engine, and how to snap it back to a real pixel grid with a fixed palette.",
    '<article class="card prose"><h1>How to fix AI-generated pixel art</h1>' +
    "<p>When you ask an image model for “pixel art” you get a normal 1024×1024 picture that only looks pixelated. Zoom in and the “pixels” are 11–13 screen pixels wide, not an integer size, their edges are blurred, the grid drifts across the image and one flat colour is really dozens of near-identical shades. Drop that into Godot or Unity and it shimmers when scaled, and palette swaps are impossible.</p>" +
    "<h2>The three problems</h2><ol><li><b>Off-grid cells</b>: the fake pixel size is fractional (for example 12.6 px) and slightly uneven.</li><li><b>Mixels</b>: cells of different sizes in one image, and soft anti-aliased edges.</li><li><b>Too many colours</b>: anti-aliasing and JPEG compression turn a 16-colour sprite into thousands of colours.</li></ol>" +
    "<h2>The fix, step by step</h2><ol><li>Find the true cell size and offset on both axes. PixelSnap measures where colour edges occur and picks the largest cell size that explains almost all of them, so it does not lock onto 2× or 3× the real size.</li><li>Snap each grid line to the nearest real edge, so a drifting grid is still sampled cell by cell.</li><li>Take each cell's dominant colour (not the average), so edges stay crisp.</li><li>Lock the result to a palette (PICO-8, Endesga 32 or an auto palette) so a whole asset set matches.</li><li>Export at an integer scale and disable filtering in the engine (Godot: Texture Filter = Nearest; Unity: Filter Mode = Point, Compression = None).</li></ol>" +
    "<h2>Limits</h2><p>Grid detection needs a visible grid. Photos, painterly images and very small or heavily blurred AI images fall back to normal downscaling, and you get a message telling you so.</p>" +
    '<h2>Go deeper</h2><ul><li><a href="/midjourney-pixel-art-fix">Fix Midjourney pixel art: a step-by-step workflow</a></li><li><a href="/pixel-art-mixels">Mixels: what they are and how to remove them</a></li><li><a href="/ai-pixel-art-too-many-colors">Reduce an AI sprite to a clean palette</a></li><li><a href="/pixel-art-grid-detection">How the grid detection works and where it fails</a></li><li><a href="/guides">All guides</a></li></ul>' +
    '<p><a class="btn" href="/app?gridfix=1">Fix an image now (free)</a></p></article>');
  return layout(o, "/ai-pixel-art-fix", "AI 生成的像素圖為什麼糊糊的？教你修成真正的像素圖｜PixelSnap",
    "AI 產生的像素風圖片常有混像素（mixels）、網格不齊、顏色太多。說明原因與修復步驟，並用 PixelSnap 自動偵測網格、統一調色盤。",
    '<article class="card prose"><h1>AI 生成的像素圖為什麼糊糊的？怎麼修成真正的像素圖</h1>' +
    "<p>用 AI 生成「pixel art」時，輸出的其實是一張 1024×1024 的一般圖片，只是看起來像像素圖。放大看會發現：每個「像素」寬 11–13 個真像素、不是整數，邊緣有漸層，格子還會在畫面上慢慢偏移，同一塊顏色裡混了幾十種相近色。直接放進遊戲引擎，縮放後就會閃爍、糊掉。</p>" +
    "<h2>三個常見問題</h2><ol><li><b>網格不齊</b>：假像素的大小是小數（例如 12.6 px），而且不完全一致。</li><li><b>混像素（mixels）</b>：同一張圖裡出現不同大小的像素與柔邊。</li><li><b>顏色過多</b>：抗鋸齒和 JPEG 壓縮讓 16 色的圖變成上千色。</li></ol>" +
    "<h2>修復步驟</h2><ol><li>找出兩個方向真正的格子大小與偏移。PixelSnap 會分析顏色邊緣出現的位置，選出「能解釋幾乎所有邊緣的最大格子」，不會誤抓成 2 倍或 3 倍大。</li><li>把每條格線吸附到最近的實際邊緣，格子飄移時也能逐格取樣。</li><li>每一格取主色而不是平均色，避免邊緣變髒。</li><li>套用固定調色盤（PICO-8、Endesga 32 或自動調色盤），統一整套素材。</li><li>以整數倍放大匯出，並在引擎裡關閉濾波（Godot：Texture Filter = Nearest；Unity：Filter Mode = Point、Compression = None）。</li></ol>" +
    "<h2>限制</h2><p>網格偵測需要圖裡看得出格子。照片、繪畫風格、太小或太糊的 AI 圖會改用一般縮放，畫面上會提示你。</p>" +
    '<p>更多教學：<a href="/zh-tw/guides">像素圖教學總覽</a>、<a href="/zh-tw/image-to-pixel-art">圖片轉像素圖</a>、<a href="/zh-tw/sprite-sheet-maker">精靈圖製作</a>。</p><p><a class="btn" href="/zh-tw/app?gridfix=1">免費試試看</a></p></article>');
}

function exportGuide(o) {
  return layout(o, "/sprite-sheet-export", t(o, "Pixel Art Sprite Sheet to Godot 4, Unity, Aseprite JSON | PixelSnap", "像素精靈圖匯入 Godot 4、Unity 與 Aseprite JSON｜PixelSnap"),
    t(o, "What is inside a PixelSnap sprite sheet ZIP and how to import it into Godot 4 (SpriteFrames .tres), Unity (Sprite Editor grid slicing) and tools that read Aseprite JSON.", "PixelSnap 精靈圖 ZIP 裡有什麼，以及如何匯入 Godot 4（SpriteFrames .tres）、Unity（Sprite Editor 格狀切圖）和讀取 Aseprite JSON 的工具。"),
    '<article class="card prose"><h1>' + t(o, "Importing a PixelSnap sprite sheet", "匯入 PixelSnap 精靈圖") + "</h1>" +
    "<p>" + t(o, "A batch export downloads <code>pixelsnap_sheet.zip</code> with four files. All frames share one cell size, laid out left-to-right, top-to-bottom, with the padding you chose between cells and no border.", "批次匯出會下載 <code>pixelsnap_sheet.zip</code>，裡面有四個檔案。所有影格同樣大小，由左到右、由上到下排列，格與格之間是你選的 padding，外圍沒有邊框。") + "</p>" +
    "<ul><li><code>pixelsnap_sheet.png</code></li><li><code>pixelsnap_sheet.json</code> – " + t(o, "Aseprite “Array” JSON (frame rects, durations, a frame tag). Phaser loads it as a texture atlas; Godot and Unity importer plugins for Aseprite JSON can read it.", "Aseprite「Array」格式 JSON（影格座標、時長、frame tag）。Phaser 可當 atlas 載入，Godot／Unity 的 Aseprite JSON 匯入外掛也能讀。") + "</li>" +
    "<li><code>pixelsnap_sheet.tres</code> – " + t(o, "Godot 4 SpriteFrames resource, one animation named <code>default</code>.", "Godot 4 SpriteFrames 資源，含一個名為 <code>default</code> 的動畫。") + "</li>" +
    "<li><code>IMPORT-UNITY.txt</code> – " + t(o, "the exact Sprite Editor settings for this sheet.", "這張精靈圖對應的 Sprite Editor 設定。") + "</li></ul>" +
    "<h2>Godot 4</h2><ol><li>" + t(o, "Copy the PNG and the .tres into the root of your project (<code>res://</code>). If you put them in a sub-folder, open the .tres in a text editor and change <code>path=\"res://pixelsnap_sheet.png\"</code>.", "把 PNG 和 .tres 放到專案根目錄（<code>res://</code>）。如果放在子資料夾，用文字編輯器把 .tres 裡的 <code>path=\"res://pixelsnap_sheet.png\"</code> 改成實際路徑。") + "</li><li>" + t(o, "Add an AnimatedSprite2D, set Sprite Frames to the .tres and press play.", "新增 AnimatedSprite2D，把 Sprite Frames 設成這個 .tres 即可播放。") + "</li><li>" + t(o, "Project Settings → Rendering → Textures → Canvas Textures → Default Texture Filter = Nearest.", "專案設定 → Rendering → Textures → Canvas Textures → Default Texture Filter = Nearest。") + "</li></ol>" +
    "<h2>Unity</h2><ol><li>" + t(o, "Import the PNG. Texture Type = Sprite (2D and UI), Sprite Mode = Multiple, Filter Mode = Point, Compression = None.", "匯入 PNG。Texture Type = Sprite (2D and UI)、Sprite Mode = Multiple、Filter Mode = Point、Compression = None。") + "</li><li>" + t(o, "Sprite Editor → Slice → Grid By Cell Size, then enter the Pixel Size and Padding from IMPORT-UNITY.txt (Offset 0, 0).", "Sprite Editor → Slice → Grid By Cell Size，填入 IMPORT-UNITY.txt 裡的 Pixel Size 與 Padding（Offset 0, 0）。") + "</li><li>" + t(o, "Unity has no built-in importer for JSON atlases; the JSON is only needed if you use a third-party Aseprite/TexturePacker JSON importer.", "Unity 沒有內建 JSON atlas 匯入；只有使用第三方 Aseprite／TexturePacker JSON 匯入工具時才需要 JSON。") + "</li></ol>" +
    '<p>' + t(o, "Step-by-step engine guides: ", "各引擎教學：") + '<a href="' + href(o, "/sprite-sheet-maker") + '">' + t(o, "sprite sheet maker", "精靈圖製作") + '</a>, <a href="' + href(o, "/godot-4-spriteframes-import") + '">Godot 4</a>' + (o.lang === "en" ? ', <a href="/unity-sprite-sheet-slicing">Unity</a>, <a href="/aseprite-json-sprite-sheet">Aseprite JSON</a>, <a href="/phaser-aseprite-atlas">Phaser</a>' : "") + '.</p>' +
    '<p><a class="btn" href="' + href(o, "/app") + '">' + t(o, "Make a sprite sheet", "製作精靈圖") + "</a></p>" + kitPromo(o) + "</article>");
}

function licenseHelp(o) {
  const m = o.manage || {};
  const portal = m.url ? '<a class="btn" href="' + esc(m.url) + '" rel="noopener">' + t(o, "Open the customer portal", "開啟客戶入口") + "</a>" : "<p class=notice>" + t(o, "Checkout is not open yet, so there is no customer portal yet. When it opens this button will take you straight there.", "付款功能尚未開放，所以目前還沒有客戶入口；開放後這裡會有直接前往的按鈕。") + "</p>";
  return layout(o, "/license", t(o, "Lost license key or cancel subscription – PixelSnap", "找回授權碼與取消訂閱｜PixelSnap"),
    t(o, "How to find a lost PixelSnap Pro license key, use it on a new device, or cancel your subscription in the Polar customer portal.", "如何找回 PixelSnap Pro 授權碼、換裝置使用，或到 Polar 客戶入口取消訂閱。"),
    '<article class="card prose"><h1>' + t(o, "Lost key, new device, or cancel", "找回授權碼、換裝置、取消訂閱") + "</h1>" + portal +
    "<h2>" + t(o, "I lost my license key", "我的授權碼不見了") + "</h2><ol><li>" + t(o, "Search your mailbox for the receipt from the payment provider (sender: Polar, subject mentions PixelSnap). The key is in that e-mail.", "在信箱搜尋金流寄來的收據（寄件者 Polar，主旨含 PixelSnap），授權碼就在信裡。") + "</li><li>" + t(o, "Or open the customer portal above, sign in with the e-mail you paid with (you get a one-time sign-in code) and copy the key from your benefits/orders.", "或開啟上方客戶入口，用付款時的 e-mail 登入（會收到一次性登入碼），在權益／訂單裡複製授權碼。") + "</li><li>" + t(o, "Still stuck? E-mail ", "還是找不到？寫信到 ") + '<a href="mailto:' + esc(o.contact) + '">' + esc(o.contact) + "</a>" + t(o, " from the address you paid with and we will look it up.", "，請用付款時的 e-mail 寄出，我們會幫你查。") + "</li></ol>" +
    "<h2>" + t(o, "Using Pro on another device", "在其他裝置使用 Pro") + "</h2><p>" + t(o, "Paste the same key in the tool on the new device. A key is for one person; if it is used on more than 6 browsers in one day, new browsers are refused until the next day.", "在新裝置的工具裡貼上同一組授權碼即可。一組授權碼限本人使用；同一天在超過 6 個瀏覽器使用時，新的瀏覽器當天會被拒絕。") + "</p>" +
    (o.pass ? "<h2>" + t(o, "Bought a Pro pass?", "買的是 Pro 通行證？") + "</h2><p>" + tf(o, "There is nothing to cancel: a pass does not renew and simply stops working {days} days after you paid. Your key stays in the customer portal if you want to look it up.", "不需要取消：通行證不會續約，付款後 {days} 天到期就會自動停止。授權碼仍留在客戶入口，需要時可以查詢。", { days: o.pass.days }) + "</p>" : "") +
    "<h2>" + t(o, "Cancel the subscription", "取消訂閱") + "</h2><p>" + t(o, "Open the customer portal, choose the PixelSnap Pro subscription and cancel. Pro keeps working until the end of the period you already paid for; nothing else is charged.", "開啟客戶入口，選擇 PixelSnap Pro 訂閱並取消。已付費期間結束前 Pro 仍可使用，之後不會再扣款。") + "</p></article>");
}

function privacy(o) {
  return layout(o, "/privacy", t(o, "Privacy policy – PixelSnap", "隱私權政策｜PixelSnap"), t(o, "How PixelSnap handles your data: images stay in your browser, what is stored for the free daily limit, and how payments work.", "PixelSnap 如何處理你的資料：圖片只在瀏覽器內處理、免費額度如何計算，以及付款資料的處理方式。"),
    '<article class="card prose"><h1>' + t(o, "Privacy policy", "隱私權政策") + "</h1><p>" + t(o, "Last updated: ", "最後更新：") + UPDATED + "</p>" +
    "<p>" + t(o, "PixelSnap is run by an individual developer in Taiwan. Contact: ", "PixelSnap 由台灣的個人開發者經營。聯絡方式：") + '<a href="mailto:' + esc(o.contact) + '">' + esc(o.contact) + "</a></p>" +
    "<h2>" + t(o, "Images", "圖片") + "</h2><p>" + t(o, "Images you open are processed only in your browser and are never sent to our server.", "你選擇的圖片只在瀏覽器中處理，不會傳送到我們的伺服器。") + "</p>" +
    "<h2>" + t(o, "Usage counting", "用量紀錄") + "</h2><p>" + t(o, "To enforce the free daily limit we store SHA-256 hashes of (your IP address + date + secret salt) and of (a random browser ID kept in your localStorage + date + salt), with a count, in a Cloudflare D1 database. We do not store raw IP addresses. The hashes change every day.", "為了執行免費版每日次數限制，我們會把「IP 位址＋日期＋秘密鹽值」以及「存在你瀏覽器 localStorage 的隨機裝置 ID＋日期＋鹽值」經 SHA-256 雜湊後連同次數存放在 Cloudflare D1。我們不儲存原始 IP，雜湊值每天都不同。") + "</p>" +
    "<h2>" + t(o, "Purchases and license keys", "購買與授權碼") + "</h2><p>" + t(o, "Payments are handled by Polar (polar.sh), our merchant of record: Polar is the seller of record on your receipt, collects and remits sales tax/VAT and processes your card. We never see card details. When you activate a key, the key is checked with that provider; we keep a hash of the key, its status and, for anti-sharing, hashes of the browser IDs that used it that day. Your key is stored in your browser's localStorage.", "付款由我們的代收金流 Polar（polar.sh）處理：你的收據由 Polar 開立，稅費由 Polar 代收代繳，卡片資料只有 Polar 看得到，我們看不到。啟用授權碼時會向該金流驗證；我們保存授權碼的雜湊值、狀態，以及為防止共用而記錄的當日使用瀏覽器 ID 雜湊值。授權碼存放在你瀏覽器的 localStorage。") + "</p>" +
    "<h2>" + t(o, "Cookies and tracking", "Cookie 與追蹤") + "</h2><p>" + t(o, "No advertising or third-party tracking cookies.", "本站不使用廣告或第三方追蹤 Cookie。") + "</p>" +
    "<h2>" + t(o, "Service providers", "服務供應商") + "</h2><p>" + t(o, "The site runs on Cloudflare Workers; Cloudflare may process connection data for security and operation.", "本站架設在 Cloudflare Workers，Cloudflare 可能為安全與運作需要處理連線資訊。") + "</p>" +
    "<h2>" + t(o, "Your rights", "你的權利") + "</h2><p>" + t(o, "To access or delete data linked to your purchase e-mail, write to ", "如需查詢或刪除與你購買 e-mail 相關的資料，請寫信到 ") + '<a href="mailto:' + esc(o.contact) + '">' + esc(o.contact) + "</a>.</p></article>");
}

function terms(o) {
  return layout(o, "/terms", t(o, "Terms of service – PixelSnap", "服務條款｜PixelSnap"), t(o, "PixelSnap terms of service: Pro license, subscriptions and cancellation, 7-day refund, liability and governing law.", "PixelSnap 服務條款：Pro 授權、訂閱與取消、7 天退款、責任限制與準據法。"),
    '<article class="card prose"><h1>' + t(o, "Terms of service", "服務條款") + "</h1><p>" + t(o, "Last updated: ", "最後更新：") + UPDATED + "</p>" +
    "<p>" + t(o, "PixelSnap is operated by an individual developer in Taiwan (“we”). Contact: ", "PixelSnap 由台灣的個人開發者（下稱「我們」）經營。聯絡方式：") + '<a href="mailto:' + esc(o.contact) + '">' + esc(o.contact) + "</a></p><ol>" +
    "<li><b>" + t(o, "Service", "服務內容") + "</b>: " + t(o, "an in-browser tool that converts images to pixel art, with a free and a paid Pro plan.", "在瀏覽器內把圖片轉換為像素圖的工具，分為免費版與付費 Pro 版。") + "</li>" +
    "<li><b>" + t(o, "Your content", "你的內容") + "</b>: " + t(o, "you must own or have the right to use the images you process. Output belongs to you; we claim no rights.", "你須擁有或有權使用所處理的圖片。輸出屬於你，我們不主張任何權利。") + "</li>" +
    "<li><b>" + t(o, "Pro license", "Pro 授權") + "</b>: " + t(o, "a key is for the purchaser only, on their own devices. Do not share or resell it. We may disable keys that are abused.", "授權碼限購買者本人在自己的裝置使用，不得分享或轉售。發現濫用時我們得停用。") + "</li>" +
    "<li><b>" + t(o, "Subscriptions and cancellation", "訂閱與取消") + "</b>: " + t(o, "subscriptions renew automatically each period. Cancel any time in the payment provider's customer portal (see ", "訂閱依週期自動續訂，可隨時在金流的客戶入口取消（見") + '<a href="' + href(o, "/license") + '">' + t(o, "Lost key / cancel", "找回授權碼／取消訂閱") + "</a>" + t(o, "); Pro then ends at the end of the paid period.", "），已付期間結束時停止。") + "</li>" +
    "<li><b>" + t(o, "Refunds", "退款") + "</b>: " + t(o, "Subscriptions: full refund on request within 7 days of your first purchase (e-mail us from the address you paid with). For yearly plans the same applies to each renewal: you can get a full refund within 7 days of the renewal charge. The key stops working after a refund.", "訂閱：首次購買後 7 天內可申請全額退款（請用付款時的 e-mail 寫信給我們）。年繳方案在每次續訂扣款後 7 天內同樣可申請全額退款。退款後授權碼即失效。") + "</li>" +
    (o.pass ? "<li><b>" + t(o, "Pro pass", "Pro 通行證") + "</b>: " + tf(o, "a one-time payment that gives Pro for {days} days from the moment your payment completes. It does not renew. Refunds: within 7 days of purchase if the key was never activated in PixelSnap, or if it does not work as described. A pass whose key has been activated is not refundable. This does not affect your rights under consumer law.", "一次付清，從付款完成那一刻起提供 {days} 天的 Pro。不會自動續約。退款：購買後 7 天內，若授權碼從未在 PixelSnap 啟用過，或無法依說明運作，可申請退款。授權碼已啟用的通行證不退款。此規定不影響你依消費者保護法令享有的權利。", { days: o.pass.days }) + "</li>" : "") +
    "<li><b>" + t(o, "Payments", "付款") + "</b>: " + t(o, "Polar (polar.sh) is the merchant of record for PixelSnap Pro: it charges you, issues the receipt and handles sales tax/VAT. PixelSnap never sees your card details.", "PixelSnap Pro 的付款由 Polar（polar.sh）擔任代收金流（merchant of record）：由 Polar 向你收款、開立收據並處理營業稅／VAT。PixelSnap 看不到你的卡片資料。") + "</li>" +
    "<li><b>" + t(o, "Purchases on itch.io", "在 itch.io 的購買") + "</b>: " + t(o, "products bought on itch.io (for example the Pixel Starter Kit) are processed by itch.io. To request a refund, e-mail us from the same address you used for the purchase.", "在 itch.io 購買的商品（例如 Pixel Starter Kit）由 itch.io 處理付款。要申請退款，請用購買時的同一個 e-mail 寫信給我們。") + "</li>" +
    "<li><b>" + t(o, "Disclaimer", "免責") + "</b>: " + t(o, "the service is provided “as is”. To the extent permitted by law we are not liable for indirect damages, and our total liability is limited to what you paid in the last 12 months.", "本服務依「現狀」提供。在法律允許範圍內，我們對間接損失不負責任，賠償上限為你過去 12 個月實際支付的金額。") + "</li>" +
    "<li><b>" + t(o, "Changes", "變更") + "</b>: " + t(o, "we may update these terms or prices and will post material changes here; periods already paid are not affected.", "我們可能更新條款或價格，重大變更會在本頁公告；已付費期間不受影響。") + "</li>" +
    "<li><b>" + t(o, "Governing law", "準據法") + "</b>: " + t(o, "the laws of Taiwan (Republic of China), without limiting any mandatory consumer rights you have where you live.", "中華民國法律；但不限制你所在地法律強制給予消費者的權利。") + "</li></ol></article>");
}

// Japanese 「特定商取引法に基づく表記」 (Specified Commercial Transactions Act disclosure), Japanese only (/ja/tokushoho).
// The operator is an individual: the address and phone number are disclosed without delay on request, as 消費者庁 guidance allows.
function tokushoho(o) {
  const mail = '<a href="mailto:' + esc(o.contact) + '">' + esc(o.contact) + "</a>";
  const pricing = '<a href="/ja/pricing">料金ページ</a>';
  const onRequest = "請求があった場合には遅滞なく開示いたします";
  const row = (k, v) => "<tr><th scope=\"row\">" + k + "</th><td>" + v + "</td></tr>";
  const rows = [
    ["販売業者", "張俊文（Zhang Junwen）"],
    ["所在地", onRequest],
    ["電話番号", onRequest],
    ["メールアドレス", mail],
    ["販売価格", "各商品の販売価格は" + pricing + "に米ドル（USD）で表示しています。<br>PixelSnap Pro（月額プラン）：US$4／月<br>PixelSnap Pro（年額プラン）：US$29／年<br>消費税などの税金が価格に含まれるか、別に加算されるかは、決済を行うPolarのチェックアウト画面に表示される金額をご確認ください。"],
    ["商品代金以外の必要料金", "上記の販売価格以外に、当方が請求する料金はありません。インターネット接続に必要な通信料はお客様のご負担となります。"],
    ["支払方法", 'クレジットカード（販売者（Merchant of Record）である<a href="https://polar.sh" rel="noopener">Polar</a>（polar.sh）の決済画面でお支払いいただきます。カード情報はPolarが取り扱い、当サイトでは保持しません）'],
    ["支払時期", "ご購入時にお支払いいただきます。月額プラン・年額プランは自動更新のサブスクリプションで、各更新時に同じ方法で請求されます。"],
    ["役務の提供時期", "お支払い完了後、直ちにご利用いただけます。ライセンスキーは、Polarからお支払い時のメールアドレス宛てにメールで送信されます（通常1分以内）。キーはPolarのカスタマーポータルでも確認できます。"],
    ["返品・キャンセル（返金）", "本サービスはデジタルコンテンツ（オンラインで提供するソフトウェア機能）のため、商品の返送はありません。返金については次のとおりです。初回購入から7日以内であれば、ご要望に応じて全額返金します。年額プランは、更新時の請求から7日以内も同様に全額返金の対象です。返金をご希望の場合は、お支払い時のメールアドレスから" + mail + "までご連絡ください。返金後、ライセンスキーは無効になります。"],
    ["解約について", 'サブスクリプションは、Polarのカスタマーポータル（<a href="https://polar.sh/pixelsnap/portal" rel="noopener">polar.sh/pixelsnap/portal</a>）からいつでも解約できます。解約後も、お支払い済みの期間が終わるまではProをご利用いただけ、その後の請求はありません。'],
    ["動作環境", "最新版のモダンブラウザ（Google Chrome、Microsoft Edge、Firefox、Safariなど）"],
  ];
  return layout(o, "/tokushoho", "特定商取引法に基づく表記｜PixelSnap",
    "PixelSnap（PixelSnap Pro）の特定商取引法に基づく表記です。販売業者、販売価格、支払方法、役務の提供時期、返金・解約について記載しています。",
    '<article class="card prose"><h1>特定商取引法に基づく表記</h1>' +
    '<table class="cmp legal"><tbody>' + rows.map((r) => row(r[0], r[1])).join("") + "</tbody></table>" +
    "</article>");
}

// ---------- programmatic landing pages ----------
const guideTitle = (g, o) => g[o.lang].h;
function swatches(name) {
  return '<ul class="sw">' + (PALETTES[name] || EXTRA_PALETTES[name] || []).map((h) => "<li><i style=\"background:#" + h + "\"></i><code>#" + h.toUpperCase() + "</code></li>").join("") + "</ul>";
}
function ldGuide(o, path, g) {
  const url = o.origin + href(o, path);
  return '<script type="application/ld+json">' + JSON.stringify([
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "PixelSnap", item: o.origin + href(o, "/") },
      { "@type": "ListItem", position: 2, name: t(o, "Guides", "教學"), item: o.origin + href(o, "/guides") },
      { "@type": "ListItem", position: 3, name: g.h, item: url }] },
    { "@context": "https://schema.org", "@type": "Article", headline: g.h, description: g.d, inLanguage: BY[o.lang].ld, mainEntityOfPage: url, dateModified: UPDATED, author: { "@type": "Organization", name: "PixelSnap", url: o.origin + "/" }, publisher: { "@type": "Organization", name: "PixelSnap", url: o.origin + "/" } }
  ]) + "<\/script>";
}
// A guide preset needs Pro when it uses a Pro palette, a width over 64 px, an upscale over x4 or Floyd–Steinberg dithering (same limits as worker.js).
const FREE_PALETTE_IDS = ["auto8", "pico8", "gameboy"];
export function needsPro(preset) {
  if (!preset) return false;
  const q = new URLSearchParams(preset);
  const pal = q.get("palette");
  const fmt = q.get("format");
  return (pal && !FREE_PALETTE_IDS.includes(pal)) || Number(q.get("width")) > 64 || Number(q.get("scale")) > 4 || q.get("dither") === "floyd" || (!!fmt && fmt !== "png");
}
function guidePage(o, slug) {
  const entry = GUIDES[slug], g = entry && entry[o.lang];
  if (!g) return null;
  const path = "/" + slug;
  const body = g.body.join("\n").replace(/\{\{L\}\}/g, BY[o.lang].prefix).replace(/\{\{swatches:(\w+)\}\}/g, (_, n) => swatches(n));
  const cta = href(o, "/app") + (g.preset ? "?" + g.preset : "");
  const rel = (g.rel || []).filter((s) => (GUIDES[s] && GUIDES[s][o.lang]) || (o.lang === "en" && STATIC_GUIDES[s]));
  const relLink = (s) => GUIDES[s] ? [GUIDES[s][o.lang].h, GUIDES[s][o.lang].d] : [STATIC_GUIDES[s][o.lang].h, STATIC_GUIDES[s][o.lang].d];
  return layout(o, path, g.t, g.d,
    '<article class="card prose guide"><nav class="crumbs" aria-label="breadcrumb"><a href="' + href(o, "/") + '">PixelSnap</a> › <a href="' + href(o, "/guides") + '">' + t(o, "Guides", "教學") + "</a></nav>" +
    "<h1>" + esc(g.h) + '</h1><p class="lead">' + g.lead + '</p><p><a class="btn" href="' + esc(cta) + '">' + esc(g.cta) + "</a></p>" +
    (o.pass && CRAFT_SLUGS.includes(slug) ? '<aside class="card ctabox passbox"><p>' + tf(o, "Need a printable chart for just one pattern? A {days}-day Pro pass is US${price}, paid once. No subscription, no renewal.", "只需要一張可列印的圖紙？{days} 日 Pro 通行證 US${price}，付一次就好，不是訂閱，也不會續約。", { days: o.pass.days, price: o.pass.price }) + ' <a href="' + href(o, "/pricing") + '#pass">' + t(o, "See the Pro pass", "查看通行證") + "</a></p></aside>" : "") +
    body +
    (CRAFT_SAMPLES[slug] ? sampleBlock(o, [CRAFT_SAMPLES[slug]]) : "") +
    '<h2>' + t(o, "FAQ", "常見問題") + "</h2>" + g.faq.map((f) => "<h3>" + esc(f[0]) + "</h3><p>" + f[1] + "</p>").join("") +
    (rel.length ? "<h2>" + t(o, "Related guides", "相關教學") + '</h2><ul class="rel">' + rel.map((s) => { const r = relLink(s); return '<li><a href="' + href(o, "/" + s) + '">' + esc(r[0]) + "</a><br><small>" + esc(r[1]) + "</small></li>"; }).join("") + "</ul>" : "") +
    (KIT_SLUGS.includes(slug) ? kitPromo(o) : "") + '<p class="ctabox"><a class="btn" href="' + esc(cta) + '">' + esc(g.cta) + "</a> <small>" + (needsPro(g.preset) ? t(o, "Preview free · export needs Pro", "預覽免費・匯出需要 Pro") : t(o, "Free in your browser. Nothing is uploaded.", "瀏覽器內免費使用，圖片不會上傳。")) + "</small></p></article>",
    ldGuide(o, path, g));
}
// Languages with only a few translated guides: the rest of the library is listed below, as English pages marked (EN).
function moreEnglish(o) {
  if (o.lang === "en") return "";
  const slugs = [...new Set(GROUPS.flatMap((gr) => gr.slugs))].filter((s) => {
    const have = GUIDES[s] ? GUIDES[s][o.lang] : STATIC_GUIDES[s] && STATIC_GUIDES[s][o.lang];
    const en = GUIDES[s] ? GUIDES[s].en : STATIC_GUIDES[s] && STATIC_GUIDES[s].en;
    return !have && en;
  });
  if (!slugs.length) return "";
  return "<h2>" + t(o, "More guides (English only)", "更多教學（僅英文）") + '</h2><ul class="rel">' + slugs.map((s) => {
    const e = GUIDES[s] ? GUIDES[s].en : STATIC_GUIDES[s].en;
    return '<li><a href="' + localPath("en", "/" + s) + '" hreflang="en">' + esc(e.h) + " (EN)</a><br><small>" + esc(e.d) + "</small></li>";
  }).join("") + "</ul>";
}
function guidesHub(o) {
  const items = (slugs) => slugs.map((s) => {
    const e = GUIDES[s] ? GUIDES[s][o.lang] : STATIC_GUIDES[s] && STATIC_GUIDES[s][o.lang];
    if (!e) return "";
    return '<li><a href="' + href(o, "/" + s) + '">' + esc(e.h) + "</a><br><small>" + esc(e.d) + "</small></li>";
  }).join("");
  return layout(o, "/guides", t(o, "Pixel Art Guides: AI Fixes, Palettes, Sprite Sheets | PixelSnap", "像素圖教學：AI 像素圖修復、調色盤、精靈圖與引擎匯入｜PixelSnap"),
    t(o, "Practical guides: convert images to pixel art, fix AI-generated pixel art, pick palettes and dithering, and import sprite sheets into Godot, Unity, Aseprite and Phaser.", "把圖片轉成像素圖、修復 AI 像素圖、選調色盤與抖色，以及把精靈圖匯入 Godot、Unity、Aseprite 與 Phaser 的實用教學。"),
    '<article class="card prose"><h1>' + t(o, "Pixel art guides", "像素圖教學") + "</h1><p>" + t(o, "Every guide uses the free PixelSnap tool in your browser and gives concrete settings you can copy.", "每篇教學都使用瀏覽器裡的 PixelSnap 工具，並提供可直接套用的設定值。") + "</p>" +
    GROUPS.map((gr) => { const li = items(gr.slugs); return li ? "<h2>" + esc(gr[o.lang]) + '</h2><ul class="rel">' + li + "</ul>" : ""; }).join("") + moreEnglish(o) +
    '<p><a class="btn" href="' + href(o, "/app") + '">' + t(o, "Open the tool", "開始使用") + "</a></p></article>");
}

function notFound(o) {
  return layout(o, "/404", t(o, "Page not found – PixelSnap", "找不到頁面｜PixelSnap"), "404", '<section class="card"><h1>' + t(o, "Page not found", "找不到這個頁面") + '</h1><p><a href="' + href(o, "/") + '">' + t(o, "Home", "回首頁") + "</a></p></section>", '<meta name="robots" content="noindex">');
}

export function renderPage(path, o) {
  o = Object.assign({ origin: "", lang: "en", contact: "wuyoung877" + "@gmail.com", freeDaily: 15, checkout: {}, manage: {} }, o || {});
  if (path !== "/404" && !langsOf(path).includes(o.lang)) return null; // e.g. /ja/privacy does not exist: the legal and help pages are English + 繁體中文 only
  switch (path) {
    case "/": return home(o);
    case "/app": return app(o);
    case "/pricing": return pricing(o);
    case "/success": return success(o);
    case "/ai-pixel-art-fix": return guide(o);
    case "/sprite-sheet-export": return exportGuide(o);
    case "/license": return licenseHelp(o);
    case "/privacy": return privacy(o);
    case "/terms": return terms(o);
    case "/tokushoho": return tokushoho(o);
    case "/404": return notFound(o);
    case "/guides": return guidesHub(o);
    default: return /^\/[a-z0-9-]+$/.test(path) ? guidePage(o, path.slice(1)) : null;
  }
}
