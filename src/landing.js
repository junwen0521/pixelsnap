// Programmatic landing pages: data + palette lists. Rendering lives in pages.js.
import A from "./landing-en-a.js";
import B from "./landing-en-b.js";
import C from "./landing-en-c.js";
import ZH from "./landing-zh.js";
import ZH2 from "./landing-zh-b.js";
import JA from "./landing-ja.js";
import ES from "./landing-es.js";
import PT from "./landing-pt.js";
import DE from "./landing-de.js";

// Same lists as src/static/app.js.txt (tests/seo.test.mjs checks they match).
export const PALETTES = {
  pico8: "000000 1D2B53 7E2553 008751 AB5236 5F574F C2C3C7 FFF1E8 FF004D FFA300 FFEC27 00E436 29ADFF 83769C FF77A8 FFCCAA".split(" "),
  gameboy: "0f380f 306230 8bac0f 9bbc0f".split(" "),
  nes: "7C7C7C 0000FC 0000BC 4428BC 940084 A80020 A81000 881400 503000 007800 006800 005800 004058 000000 BCBCBC 0078F8 0058F8 6844FC D800CC E40058 F83800 E45C10 AC7C00 00B800 00A800 00A844 008888 F8F8F8 3CBCFC 6888FC 9878F8 F878F8 F85898 F87858 FCA044 F8B800 B8F818 58D854 58F898 00E8D8 787878 FCFCFC A4E4FC B8B8F8 D8B8F8 F8B8F8 F8A4C0 F0D0B0 FCE0A8 F8D878 D8F878 B8F8B8 B8F8D8 00FCFC F8D8F8".split(" "),
  cga: "000000 0000AA 00AA00 00AAAA AA0000 AA00AA AA5500 AAAAAA 555555 5555FF 55FF55 55FFFF FF5555 FF55FF FFFF55 FFFFFF".split(" "),
  endesga32: "be4a2f d77643 ead4aa e4a672 b86f50 733e39 3e2731 a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 ffffff c0cbdc 8b9bb4 5a6988 3a4466 262b44 181425 ff0044 68386c b55088 f6757a e8b796 c28569".split(" ")
};

// Palettes that are not built into the tool; pages load them through the custom HEX preset (?palette=custom&custom=hex-hex-...).
export const EXTRA_PALETTES = {
  sweetie16: "1a1c2c 5d275d b13e53 ef7d57 ffcd75 a7f070 38b764 257179 29366f 3b5dc9 41a6f6 73eff7 f4f4f4 94b0c2 566c86 333c57".split(" "),
};

// slug -> { en: {...}, zh?: {...} }
export const GUIDES = {};
for (const [slug, v] of Object.entries({ ...A, ...B, ...C })) GUIDES[slug] = { en: v.en };
// Other languages: slug -> fields (see landing-zh.js); every localized page must have an English page.
for (const [lang, data] of Object.entries({ zh: { ...ZH, ...ZH2 }, ja: JA, es: ES, pt: PT, de: DE })) {
  for (const [slug, v] of Object.entries(data)) { if (!GUIDES[slug]) throw new Error(lang + " page without en page: " + slug); GUIDES[slug][lang] = v; }
}

// Hub page groups (the two older static guides are listed too).
export const STATIC_GUIDES = {
  "ai-pixel-art-fix": { en: { h: "How to fix AI-generated pixel art", d: "Why AI pixel art looks wrong in a game engine and how to snap it to a real grid." }, zh: { h: "AI 生成的像素圖怎麼修成真正的像素圖", d: "AI 像素圖為什麼放進引擎會糊、會閃，以及修復步驟。" } },
  "sprite-sheet-export": { en: { h: "Importing a PixelSnap sprite sheet", d: "What is in the ZIP and how to import it into Godot 4, Unity and Aseprite JSON tools." }, zh: { h: "匯入 PixelSnap 精靈圖", d: "ZIP 裡有什麼，以及如何匯入 Godot 4、Unity 與 Aseprite JSON 工具。" } }
};
export const GROUPS = [
  { en: "Convert images to pixel art", zh: "圖片轉像素圖", ja: "画像をドット絵に変換", es: "Convertir imágenes en pixel art", pt: "Converter imagens em pixel art", de: "Bilder in Pixel Art umwandeln", slugs: ["image-to-pixel-art", "png-to-pixel-art-32x32", "pixel-art-canvas-sizes", "pixel-art-dithering", "pixel-art-integer-scaling"] },
  { en: "Pixel art for a specific use", zh: "特定用途的像素圖", ja: "用途別のドット絵", es: "Pixel art para un uso concreto", pt: "Pixel art para um uso específico", de: "Pixel Art für einen bestimmten Zweck", slugs: ["pixel-art-converter-for-sprites", "image-to-8-bit", "photo-to-cross-stitch-pixel-pattern", "photo-to-perler-bead-pattern", "photo-to-pixel-art-minecraft", "pixel-art-profile-picture"] },
  { en: "Fix AI-generated pixel art", zh: "修復 AI 像素圖", ja: "AI生成ドット絵の修正", es: "Corregir pixel art generado por IA", pt: "Corrigir pixel art gerado por IA", de: "KI-Pixel-Art reparieren", slugs: ["ai-pixel-art-fix", "midjourney-pixel-art-fix", "pixel-art-mixels", "ai-pixel-art-too-many-colors", "pixel-art-grid-detection"] },
  { en: "Palettes", zh: "調色盤", ja: "パレット", es: "Paletas", pt: "Paletas", de: "Paletten", slugs: ["pico-8-palette-converter", "game-boy-pixel-art-converter", "nes-palette-pixel-art", "endesga-32-palette-pixel-art", "cga-palette-pixel-art", "sweetie-16-palette-pixel-art"] },
  { en: "Sprite sheets and game engines", zh: "精靈圖與遊戲引擎", ja: "スプライトシートとゲームエンジン", es: "Hojas de sprites y motores de juego", pt: "Sprite sheets e engines de jogos", de: "Sprite-Sheets und Spiel-Engines", slugs: ["sprite-sheet-maker", "sprite-sheet-export", "godot-4-spriteframes-import", "aseprite-json-sprite-sheet", "unity-sprite-sheet-slicing", "phaser-aseprite-atlas"] }
];
