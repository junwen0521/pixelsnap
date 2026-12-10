// PixelSnap locales + string tables. (c) 2026 張俊文, MIT License.
// English lives at the root (x-default); every other language under its own prefix.
import { ROWS, CLIENT_ROWS } from "./i18n-strings.js";
import "./i18n-pass.js"; // adds the Pro pass strings to ROWS / CLIENT_ROWS before the tables are built

export const LOCALES = [
  { code: "en", prefix: "", hreflang: "en", html: "en", og: "en_US", ld: "en", name: "English" },
  { code: "zh", prefix: "/zh-tw", hreflang: "zh-Hant-TW", html: "zh-Hant-TW", og: "zh_TW", ld: "zh-TW", name: "繁體中文" },
  { code: "ja", prefix: "/ja", hreflang: "ja", html: "ja", og: "ja_JP", ld: "ja", name: "日本語" },
  { code: "es", prefix: "/es", hreflang: "es", html: "es", og: "es_ES", ld: "es", name: "Español" },
  { code: "pt", prefix: "/pt-br", hreflang: "pt-BR", html: "pt-BR", og: "pt_BR", ld: "pt-BR", name: "Português (Brasil)" },
  { code: "de", prefix: "/de", hreflang: "de", html: "de", og: "de_DE", ld: "de", name: "Deutsch" },
];
export const BY = Object.fromEntries(LOCALES.map((l) => [l.code, l]));
export const ALL = LOCALES.map((l) => l.code);
// Languages whose UI strings come from the string tables (en and zh are written inline in pages.js).
export const TABLE_LANGS = ["ja", "es", "pt", "de"];

export const localPath = (lang, p) => BY[lang].prefix + (p === "/" && BY[lang].prefix ? "" : p);
// "/ja/app" -> { lang: "ja", page: "/app" }
export function splitLocale(p) {
  for (const l of LOCALES) if (l.prefix && (p === l.prefix || p.startsWith(l.prefix + "/"))) return { lang: l.code, page: p.slice(l.prefix.length) || "/" };
  return { lang: "en", page: p };
}

const build = (rows) => {
  const d = {}; for (const lang of TABLE_LANGS) d[lang] = new Map();
  for (const row of rows) TABLE_LANGS.forEach((lang, i) => { if (row[i + 1]) d[lang].set(row[0], row[i + 1]); });
  return d;
};
export const DICT = build(ROWS);
export const CLIENT_DICT = build(CLIENT_ROWS);
// English strings that had no translation when a page was rendered (tests assert this stays empty).
export const MISSES = new Set();
export function tl(lang, en) {
  const v = DICT[lang] && DICT[lang].get(en);
  if (v === undefined) { MISSES.add(lang + "|" + en); return en; }
  return v;
}
// /static/i18n-<lang>.js: the client strings for the tool page (read by app.js as window.PS_I18N)
export const clientScript = (lang) => "window.PS_I18N=" + JSON.stringify(Object.fromEntries(CLIENT_DICT[lang] || [])).replace(/</g, "\\u003c") + ";";
