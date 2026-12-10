# PixelSnap

Fix AI-generated "fake" pixel art, convert images to pixel art, and batch-export sprite sheets for game engines.
Runs on Cloudflare Workers (free plan) + D1. Live: https://pixelsnap.wuyoung877.workers.dev

- English at `/` (x-default); 繁體中文 `/zh-tw`, 日本語 `/ja`, Español `/es`, Português (Brasil) `/pt-br`, Deutsch `/de`. The redirect is a tiny inline script in <head> (`HEAD_JS` in pages.js, allowed by a SHA-256 hash in the CSP that worker.js computes): a saved choice (`ps_lang`) wins, otherwise a first visit on an English page follows the browser language (Traditional Chinese only for zh-TW/HK/MO/Hant, never Simplified), and only when that page exists in the language. Crawlers have no saved choice and are never redirected. `/ja/` -> `/ja` (301).
- All image processing happens in the browser (`src/static/app.js.txt`). The Worker serves pages, counts free exports, validates license keys and handles payment webhooks (`src/worker.js`).
- No third-party runtime code. Palettes are public colour lists (PICO-8, Game Boy, CGA, NES, Endesga 32).

## Plans

| | Free | Pro |
|---|---|---|
| Exports | 5 / day per browser (device id) + 30 / day per IP ceiling; reset 00:00 UTC = 08:00 Taiwan | unlimited |
| Width / upscale | 64 px / ×4 | 256 px / ×16 |
| AI grid fix | ✔ (output ≤ 64 px) | ✔ |
| Palettes | auto 8, PICO-8, Game Boy | all + custom HEX + auto 2–64 + unlimited |
| Dithering | none, Bayer | + Floyd–Steinberg |
| Sprite sheet batch ZIP (PNG + Aseprite JSON + Godot 4 .tres + Unity slice settings) | — | ✔ |
| Export formats | PNG | + SVG, indexed PNG, palette files (.gpl/.hex/.pal), cross-stitch chart PDF, bead chart PDF, colour list CSV |

Limits are enforced by `/api/export` (402 = Pro needed, 429 = daily limit, 403 = key shared on > 6 browsers today).
The image work itself is client-side, so a technical user can bypass Pro in DevTools; at US$4 this is accepted (see review notes in the commit).

## Pro export formats

The format picker (`#format` in the tool) sends `format` to `/api/export`. `png` is free; `svg`, `indexed`, `palette`, `stitch`, `bead` and `csv` are Pro: a free request gets 402 (`features` contains `format`, the message names the format) **before** any free quota is consumed, an unknown name gets 400 `bad_format`, and a Pro key gets `{ok:true, plan:"pro", format}`. As with every other export the files themselves are built in the browser (images are never uploaded), so the server decides who may export; a determined user can bypass that in DevTools, as noted above.

| Format | File | Notes |
|---|---|---|
| SVG | `pixelsnap.svg` | one `<path>` per colour made of 1×1-cell runs, `shape-rendering="crispEdges"`, viewBox = pixel size, width/height = pixel size × the chosen upscale; transparent pixels are left out |
| Indexed PNG | `pixelsnap_indexed.png` | colour type 3, 8 bit, real pixel size (×1, the upscale is ignored), a colour table of every colour in the image (≤ 256 colours, ≤ 255 plus the transparent entry when the image has transparent pixels). The transparent entry (tRNS) is the **last** palette entry, so index n matches line n of the .gpl / .hex / .pal files (for a fixed palette; an automatic palette is merged in the palette files, see below, but not in the indexed PNG). Not tested inside Aseprite itself, only with Pillow and a byte-level parser |
| Palette files | `pixelsnap_palette.zip` | `.gpl` (GIMP/Aseprite/Krita), `.hex` (one HEX per line), `.pal` (JASC-PAL 0100, CRLF). A fixed palette (PICO-8, Game Boy, NES, Endesga 32, CGA, custom) lists all its colours in the original order; an automatic palette lists the colours in use after merging near-identical shades. ZIP entries carry the real DOS date and time |
| Cross-stitch chart | `pixelsnap_cross-stitch_chart.pdf` | A4 PDF 1.4 written by hand: summary + legend (symbol, HEX, RGB, stitch count; two columns above 24 colours so the legend and the note always fit on page 1) + finished size for 11/14/18 ct (decimal comma in es/pt/de), page map when there is more than one page, then the chart in pages of at most 32×45 stitches (the axis is split into equal parts, so there are no sliver pages: 64 wide = 2 pages of 32) with a heavy line every 10 stitches |
| Bead chart | `pixelsnap_bead_chart.pdf` | same, one page per 29×29 board with bead counts for that board, total legend and a board map (row-column). The tool suggests a width that fills whole boards when yours leaves a small partial board |
| Colour list | `pixelsnap_colours.csv` | symbol, hex, r, g, b, count, percent, plus a total row (UTF-8 with BOM so spreadsheets read the symbols) |

**PDF text.** Latin labels (en, es, pt, de) use the standard Helvetica fonts. Japanese and Traditional Chinese labels are drawn from vector glyph outlines of Noto Sans CJK (SIL OFL 1.1), only the glyphs those labels need (`src/static/cjk-ja.json.txt`, `cjk-zh.json.txt`, built by `tools/build-cjk.py`; the browser fetches the file when a ja/zh chart is exported, and falls back to English labels if it cannot). The outlines are Form XObjects, so no font is embedded; the CJK text is therefore **not selectable or searchable** in a PDF viewer (the Info title is real text). Symbols come from a 64-character set without look-alikes (no I/O/Q, no B/S/Z next to 8/5/2, no b/d/p/q, no mirrored pairs).

**Near-identical colours.** With an automatic palette, colours closer than CIE76 ΔE 3 are merged (the most frequent colour of a group wins) for the charts, CSV and palette files; the format preview shows the merged colour count and the export uses the same merged image. Fixed palettes, SVG and the indexed PNG are never merged.

**Samples.** `/samples/cross-stitch-chart-sample-<lang>.pdf` and `/samples/bead-chart-sample-<lang>.pdf` (en, zh, ja, es, pt, de) are real exports of a 29×29 flower picture drawn in code (`tools/make-samples.mjs`, original artwork), embedded in `src/samples.js`; `/static/sample-{stitch,bead}.png` are crops of the chart grid. They appear on the pricing page and the two craft guides in every language; `tests/samples.test.mjs` fails when the stored PDFs no longer match the app code (regenerate with `node tools/make-samples.mjs`). Guide CTAs deep-link `/app?…&format=stitch|bead` (also `svg|indexed|palette|gpl|csv`).

**Paywall copy.** When /api/export refuses only the format, the tool says what is paid ("PNG is free. The cross-stitch chart … is Pro.") with a link to the localized pricing page; refusals for other reasons keep the "change the settings" advice.

Limits, stated honestly: charts support at most 64 colours (the symbol set), the indexed PNG and palette files at most 256; the non-PNG formats export one image at a time (not the sprite-sheet batch); transparent pixels are left blank in charts; colours are HEX/RGB only - **there is no DMC/Anchor thread matching and no Perler/Hama bead matching, and no Minecraft block matching**; .ase/.aco/.aseprite files are not written; there is no black-and-white "symbols only" print mode yet. Symbols are assigned by descending colour count (ties by HEX), so the same image always gives the same chart. Idea, not built: a one-time pass for people who only need one chart.

## Payments — IMPORTANT

**Lemon Squeezy closed new sign-ups on 2026-11-16 and stops processing payments on 2027-03-31.** Do not plan on it.
The default is now **Polar** (merchant of record, pays out to individuals in Taiwan via Stripe Connect Express, hosts the customer portal and license keys).
With no provider configured the pricing buttons show "Coming soon" and `/api/checkout` returns 503.

### Polar setup (recommended)
1. Create an organization at polar.sh, then a product "PixelSnap Pro" with a monthly (US$4) and a yearly (US$29) price.
2. Add a **License Keys** benefit (prefix e.g. `PIXELSNAP`) to the product. Polar e-mails the key, shows it in the customer portal and revokes it when the subscription ends.
3. Create checkout links for both prices; success URL `https://pixelsnap.wuyoung877.workers.dev/success`.
4. Worker vars/secrets:
   - `POLAR_ORGANIZATION_ID` (required — keys from other organizations are rejected)
   - `POLAR_BENEFIT_ID` (optional, restricts to this benefit)
   - `POLAR_CHECKOUT_URL_MONTHLY`, `POLAR_CHECKOUT_URL_YEARLY`
   - `POLAR_PORTAL_URL` = `https://polar.sh/<org-slug>/portal` (lost key + cancel page links here)
   - `POLAR_API_BASE` = `https://sandbox-api.polar.sh` only for sandbox tests
No webhook is needed: keys are validated against `/v1/customer-portal/license-keys/validate` and cached 6 h in D1 (3-day grace if Polar is down).

### Pro pass (one-time, expires, no renewal) — off until configured

A short one-time purchase for people who need one thing (a cross-stitch or bead chart): **3 days of Pro for US$3**, paid once, no subscription. It is a second Polar product with its **own** License Keys benefit that expires N days after purchase (Polar: "Expires" on a one-time product counts from the payment; subscription keys ignore it). Nothing about it is shown or sold until all of these are set (Worker vars/secrets):
- `PASS_ENABLED=1`
- `POLAR_CHECKOUT_URL_PASS` checkout link of the pass product (success URL `https://pixelsnap.wuyoung877.workers.dev/success?pass=1`)
- `POLAR_PASS_BENEFIT_ID` id of the pass product's License Keys benefit (also lets the worker recognise pass keys)
- optional `PASS_DAYS` (default 3, clamped to 2..14; must equal the benefit's expiry) and `PASS_PRICE_USD` (display only, default `3`)

How it works: the key is validated like every Polar key; a key of the pass benefit must carry an `expires_at` no more than 31 days away or it is refused (a mis-set benefit can never become a lifetime key); `expires_at` is re-checked on our side even while Polar's answer is cached; pass answers are cached 1 h instead of 6 h so a refund bites quickly; `/api/status` and `/api/license/activate` return `kind: "pass"`, and the tool shows "Pro pass (ends …)". With `PASS_ENABLED=1`, one-time orders arriving through the legacy Lemon Squeezy / Stripe webhooks become a `PASS_DAYS` pass (licenses.plan = `pass`) instead of a lifetime key. No Polar webhook and no schema change are needed. Tests: `node tests/pass.test.mjs` (unit, webhook, expiry, 6 locales) and `npm run test:pass-ui` (headless Chrome).

### Lemon Squeezy / Stripe (legacy, still supported)
`LEMONSQUEEZY_CHECKOUT_URL_MONTHLY|YEARLY`, `LEMONSQUEEZY_WEBHOOK_SECRET` (webhook `/api/webhooks/lemonsqueezy`), or
`STRIPE_PAYMENT_LINK_MONTHLY|YEARLY`, `STRIPE_WEBHOOK_SECRET` (`/api/webhooks/stripe`), `STRIPE_PORTAL_URL`.
These issue `PS-XXXX-XXXX-XXXX-XXXX` keys through the claim flow on `/success`.

Other vars: `HASH_SALT` (secret, required), `CONTACT_EMAIL` (default wuyoung877@gmail.com), `SITE_URL`.

### Manual keys
```bash
wrangler d1 execute pixelsnap-db --remote --command "INSERT INTO licenses (key,plan,status,provider,external_id,expires_at,created_at) VALUES ('PS-AAAA-BBBB-CCCC-DDDD','pro','active','manual','m-1',NULL,datetime('now'))"
wrangler d1 execute pixelsnap-db --remote --command "UPDATE licenses SET status='expired' WHERE key='PS-AAAA-BBBB-CCCC-DDDD'"
```

## Deploy
```bash
npm i
wrangler d1 execute pixelsnap-db --remote --file=schema.sql   # idempotent (CREATE TABLE IF NOT EXISTS)
wrangler deploy
```

## Tests
```bash
npm test                       # core (synthetic grids, determinism, sheet/.tres/JSON/zip) + formats (SVG/GPL/HEX/PAL/CSV/indexed PNG/PDF parsed back with python, PIL and poppler) + API + webhooks + SEO (all languages) + i18n
npm run test:real              # real AI pixel art from github.com/KennethJAllen/proper-pixel-art (network + python3 Pillow)
npx wrangler d1 execute pixelsnap-db --local --file=schema.sql && npx wrangler dev --local --port 8799 &
IMG_DIR=<dir with demon.png bat.png ash.png> npm run test:ui    # headless Chrome, desktop + 390px mobile
# local Pro run: node tests/dev-server.mjs seeds the in-memory key PS-DEVT-ESTK-EYAA-AAAA; PS_TEST_LICENSE=<key> turns on the Pro download checks (a key works on 6 browsers a day)
```
The Godot 4 `.tres` output was verified by loading it in Godot 4.3 headless (3 frames, regions and FPS correct).

## Known limits
- Grid fix assumes square cells and a visible grid; photos / painterly images fall back to normal downscaling (the UI says so).
- Sprite sheets use one cell size (largest frame); frames are top-left aligned; no per-frame trim/pivot.
- Unity has no built-in JSON atlas importer; the ZIP includes exact Sprite Editor grid-slice settings instead.

## Free limits
- Free exports: output WIDTH up to 64 px (the server checks the width only; a 3:4 portrait at width 56 is 56x75 and is free), x1-x4, three palettes, Bayer dithering. Height only has a safety cap of 512 px. Pro: width up to 256 px, x16, all palettes, Floyd-Steinberg, sprite sheets. The 402 answer carries a plain-language `message`.
- The daily reset (00:00 UTC) is shown in the visitor's own time zone by app.js (`.reset-utc`).
- `/success` (where Polar sends buyers) exists in all six languages, is noindex, and the head script moves the visitor to the saved or browser language keeping the query string.

## Languages (i18n)
- `src/i18n.js` lists the locales and builds the string tables; `src/i18n-strings.js` holds them as rows `[English, ja, es, pt-BR, de]`. The English text is the key, so a page that needs a string with no row falls back to English and `tests/i18n.test.mjs` fails. English and 繁體中文 are written inline in `src/pages.js` (`t(o, en, zh)`; `tf` for `{placeholders}`).
- The tool's own messages come from `/static/i18n-<lang>.js` (`window.PS_I18N`, built from `CLIENT_ROWS`) and `T()` / `F()` in `app.js.txt`.
- Home, tool, pricing and the guide hub exist in all six languages. Privacy, terms, license help, the AI-fix page and the engine export page stay English + 繁體中文 (other languages link to the English page, marked "(EN)"). Guides are translated individually; `langsOf()` decides hreflang and sitemap entries from what exists.
- Guide data for a language is `src/landing-<lang>.js` (slug -> fields); links inside use `{{L}}` for the language prefix. `tests/seo.test.mjs` applies the same quality gates to every language.
- Browser tests need a local server: `node tests/dev-server.mjs 8799` (real worker code, in-memory D1), then `BASE_URL=http://127.0.0.1:8799 IMG_DIR=<dir> node tests/ui.test.mjs`. The UI test also loads every preset linked from a guide and checks that it applies.

## License
MIT © 2026 張俊文

## Landing pages and SEO

`src/landing*.js` hold the programmatic guide pages (26 English plus translations: 9 Traditional Chinese, 4 Japanese, 5 each Spanish, Portuguese, German). `src/pages.js` renders them with canonical, hreflang (only for languages that exist), Open Graph, Breadcrumb/Article JSON-LD; `/sitemap.xml` is generated from the same list. `tests/seo.test.mjs` enforces quality gates (title/description length, one h1, minimum words, no near-duplicate pages, all internal links resolve, palettes identical to the app). The social preview image is generated by `node tools/make-og.mjs`. Deep links such as `/app?width=32&palette=pico8&dither=bayer&gridfix=1` preset the tool.
