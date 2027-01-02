const ORIGIN="https://pixelsnap.indiepixeltools.com";
const E="/endesga-32-palette-pixel-art";
const M="/pixel-art-mixels";
const prefix={en:"",zh:"/zh-tw",cn:"/zh-cn"};
const hp=l=>prefix[l]||"/";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const H={
en:{
title:"PixelSnap – Fix AI Pixel Art & Convert Images to Sprites",
desc:"Convert images into clean pixel art in your browser. Fix uneven AI pixel grids, choose a consistent palette, and export sprites. Follow our practical workflow and try it free.",
h:"Turn AI pixel art into clean, game-ready sprites",
intro:"PixelSnap rebuilds pixel art on a consistent grid and reduces it to a chosen color palette. Start with one image, check the result, and then prepare the rest of your game assets.",
language:"Choose language",
workflow:"From your original image to a finished game asset",
steps:[
["Identify the starting image","Use a PNG of the original artwork whenever possible. If an AI image already looks like enlarged pixel art, enable the grid fix. If you are converting a photograph or a smooth drawing, choose the output size first and simplify the colors. Keep the original file for comparison."],
["Choose colors for the whole project","Place a character, an item, and part of the background together. Choose a shared palette before converting every file. Start with a free palette such as PICO-8 or Game Boy, or preview Endesga 32. Exporting with Endesga 32 requires PixelSnap Pro."],
["Check the image at two sizes","Zoom in without smoothing to find uneven blocks and stray colors. Then view the image at its intended size in the game. A detailed sprite can look good when enlarged but become difficult to recognize when displayed as a small character."],
["Prepare animation frames together","Use the same canvas size, alignment, and palette for every frame of an animation. Keep a native-size master and enlarge copies by whole-number factors. Before exporting a complete set, test one frame in your game engine."]
],
table:"Which workflow should you use?",
cols:["Your image or goal","What to do","Guide"],
rows:[
["AI artwork with blurry or uneven pixels","Restore a single consistent grid before reducing colors.","AI pixel art repair"],
["A character made of differently sized blocks","Separate parts drawn at different scales and inspect each part.","Understanding mixels"],
["Several assets that need matching colors","Choose a shared palette and a small shading group for each material.","Endesga 32 colors"],
["A photo or drawing","Choose an output width and compare the result with and without dithering.","Image conversion"]
],
limitsTitle:"Check these limitations before converting a large set",
limits:"PixelSnap fits one axis-aligned grid to each image. It cannot automatically separate a character and background drawn at different pixel scales, and rotated artwork may need to be redrawn. The free plan includes 15 exports per day per browser. Preview your image first to decide whether the result meets your needs.",
guides:"Explore the guides",
open:"Open PixelSnap",
pricing:"Compare free and Pro plans",
privacy:"Privacy",
local:"Images are processed in your browser and never uploaded.",
contact:"Contact:",
note:"",
related:"Continue with these practical guides"
},
zh:{
title:"PixelSnap｜修復 AI 像素圖，將圖片轉成遊戲精靈圖",
desc:"在瀏覽器中將圖片轉成清楚的像素圖，修復不均勻的 AI 像素網格、選擇一致的色盤並匯出精靈圖。依照實用流程免費試用。",
h:"將 AI 像素圖轉成清楚、可用於遊戲的精靈圖",
intro:"PixelSnap 會在一致的網格上重建像素圖，並將顏色減少至選定的色盤。先處理一張圖片、檢查結果，再準備其他遊戲素材。",
language:"選擇語言",
workflow:"從原始圖片到完成的遊戲素材",
steps:[
["確認原始圖片的類型","盡可能使用原始作品的 PNG。如果 AI 圖片看起來已經像放大的像素圖，請啟用網格修復。如果要轉換照片或平滑的插畫，先選擇輸出尺寸，再簡化顏色。保留原始檔案以便比較。"],
["為整個專案選擇顏色","將角色、道具和一部分背景放在一起，在轉換所有檔案前選擇共用色盤。可以先使用免費的 PICO-8 或 Game Boy 色盤，或預覽 Endesga 32。使用 Endesga 32 匯出需要 PixelSnap Pro。"],
["以兩種尺寸檢查圖片","在不使用平滑處理的情況下放大圖片，找出不均勻的區塊和多餘顏色。再以遊戲中預計使用的尺寸查看。細節豐富的精靈圖放大時可能很好看，但縮小成小型角色後可能難以辨識。"],
["一起準備動畫畫格","同一段動畫的每個畫格都使用相同的畫布尺寸、對齊方式和色盤。保留原始像素尺寸的主要版本，並以整數倍率放大副本。匯出整組素材前，先在遊戲引擎中測試一個畫格。"]
],
table:"應該使用哪一種處理流程？",
cols:["圖片或目標","處理方式","教學"],
rows:[
["像素模糊或不均勻的 AI 作品","先還原成單一且一致的網格，再減少顏色。","修復 AI 像素圖"],
["由不同大小區塊組成的角色","分開以不同比例繪製的部分，再逐一檢查。","了解混合像素"],
["需要使用一致顏色的多個素材","選擇共用色盤，並為每種材質選擇少量明暗顏色。","Endesga 32 色碼"],
["照片或插畫","選擇輸出寬度，並比較啟用與關閉抖色的結果。","圖片轉換"]
],
limitsTitle:"大量轉換前，請先確認這些限制",
limits:"PixelSnap 會為每張圖片套用一個與水平、垂直方向平行的網格。它無法自動分開以不同像素比例繪製的角色和背景，旋轉過的作品也可能需要重畫。免費方案每個瀏覽器每天可匯出 15 次。請先預覽圖片，確認結果是否符合需求。",
guides:"瀏覽教學",
open:"開啟 PixelSnap",
pricing:"比較免費版與 Pro 方案",
privacy:"隱私權",
local:"圖片會在你的瀏覽器中處理，不會上傳。",
contact:"聯絡方式：",
note:"",
related:"繼續閱讀這些實用教學"
},
cn:{
title:"PixelSnap｜修复 AI 像素画，将图片转换成游戏精灵图",
desc:"在浏览器中将图片转换成清晰的像素画，修复不均匀的 AI 像素网格、选择一致的调色板并导出精灵图。按照实用流程免费试用。",
h:"将 AI 像素画转换成清晰、可用于游戏的精灵图",
intro:"PixelSnap 会在一致的网格上重建像素画，并将颜色减少到选定的调色板。先处理一张图片、检查结果，再准备其他游戏素材。",
language:"选择语言",
workflow:"从原始图片到完成的游戏素材",
steps:[
["确认原始图片的类型","尽可能使用原始作品的 PNG。如果 AI 图片看起来已经像放大的像素画，请启用网格修复。如果要转换照片或平滑的插画，先选择输出尺寸，再简化颜色。保留原始文件以便比较。"],
["为整个项目选择颜色","将角色、道具和一部分背景放在一起，在转换所有文件前选择共享调色板。可以先使用免费的 PICO-8 或 Game Boy 调色板，或预览 Endesga 32。使用 Endesga 32 导出需要 PixelSnap Pro。"],
["以两种尺寸检查图片","在不使用平滑处理的情况下放大图片，找出不均匀的区块和多余颜色。再以游戏中预计使用的尺寸查看。细节丰富的精灵图放大时可能很好看，但缩小成小型角色后可能难以识别。"],
["一起准备动画帧","同一段动画的每一帧都使用相同的画布尺寸、对齐方式和调色板。保留原始像素尺寸的主版本，并以整数倍率放大副本。导出整组素材前，先在游戏引擎中测试一帧。"]
],
table:"应该使用哪一种处理流程？",
cols:["图片或目标","处理方式","教程"],
rows:[
["像素模糊或不均匀的 AI 作品","先恢复成单一且一致的网格，再减少颜色。","修复 AI 像素画"],
["由不同大小区块组成的角色","分开以不同比例绘制的部分，再逐一检查。","了解混合像素"],
["需要使用一致颜色的多个素材","选择共享调色板，并为每种材质选择少量明暗颜色。","Endesga 32 色值"],
["照片或插画","选择输出宽度，并比较启用与关闭抖动的结果。","图片转换"]
],
limitsTitle:"大量转换前，请先确认这些限制",
limits:"PixelSnap 会为每张图片应用一个与水平、垂直方向平行的网格。它无法自动分开以不同像素比例绘制的角色和背景，旋转过的作品也可能需要重画。免费方案每个浏览器每天可导出 15 次。请先预览图片，确认结果是否符合需求。",
guides:"浏览教程",
open:"打开 PixelSnap",
pricing:"比较免费版与 Pro 方案",
privacy:"隐私",
local:"图片会在你的浏览器中处理，不会上传。",
contact:"联系方式：",
note:"首页、转换工具和主要教程均提供简体中文。部分其他教程目前仅提供英文，链接中会标注（EN）。",
related:"继续阅读这些实用教程"
}
};

const homeLangs=[
["en","/","English"],["zh-Hant-TW","/zh-tw","繁體中文"],["zh-Hans","/zh-cn","简体中文"],
["ja","/ja","日本語"],["es","/es","Español"],["pt-BR","/pt-br","Português (Brasil)"],["de","/de","Deutsch"]
];
const altTags=()=>homeLangs.map(([l,p])=>'<link rel="alternate" hreflang="'+l+'" href="'+ORIGIN+p+'">').join("")+'<link rel="alternate" hreflang="x-default" href="'+ORIGIN+'/">';

function section(l){
 const d=H[l],pre=prefix[l],existing=prefix[l];
 const targets=[existing+"/ai-pixel-art-fix",pre+M,pre+E,existing+"/image-to-pixel-art"];
 let s='<section class="card prose psx" id="pixel-workflow"><nav class="psx-langs" aria-label="'+esc(d.language)+'">'+
 homeLangs.slice(0,3).map(([hl,p,name],i)=>'<a data-psx-lang="'+["en","zh","cn"][i]+'" href="'+p+'" lang="'+hl+'" hreflang="'+hl+'"'+((["en","zh","cn"][i]===l)?' aria-current="page"':'')+'>'+name+'</a>').join("")+'</nav>';
 s+='<h2>'+esc(d.workflow)+'</h2><ol>'+d.steps.map(([h,p])=>'<li><strong>'+esc(h)+'</strong><p>'+esc(p)+'</p></li>').join("")+'</ol>';
 s+='<h2>'+esc(d.table)+'</h2><table class="cmp"><thead><tr>'+d.cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join("")+'</tr></thead><tbody>'+
 d.rows.map((r,i)=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td><a href="'+targets[i]+'">'+esc(r[2])+'</a></td></tr>').join("")+'</tbody></table>';
 s+='<h2>'+esc(d.limitsTitle)+'</h2><p>'+esc(d.limits)+'</p><p><a class="psx-btn" href="'+existing+'/app">'+esc(d.open)+'</a> · <a href="'+existing+'/pricing">'+esc(d.pricing)+'</a></p>';
 if(l==="cn")s+='<h2>像素编辑器：手动修瑕疵</h2><p>转换出来的像素画有时会有杂点或断线。转换后点击结果下方的“编辑像素”，就能打开像素编辑器手动修正：铅笔、橡皮擦、油漆桶、滴管、直线、矩形和移动，支持镜像绘制，可以撤销、重做、缩放并显示像素网格。编辑结果会用在预览和所有导出格式。所有人都能免费使用，手机和电脑都可以；下载时仍按免费版和 Pro 的导出规则计算。</p>';
 if(d.note)s+='<p>'+esc(d.note)+'</p>';
 return s+'</section>';
}

function metadata(html,title,desc){
 html=html.replace(/<title>[\s\S]*?<\/title>/,()=>"<title>"+esc(title)+"</title>");
 for(const [a,n,v] of [["name","description",desc],["property","og:title",title],["property","og:description",desc],["name","twitter:title",title],["name","twitter:description",desc]]){
  html=html.replace(new RegExp('<meta\\s+'+a+'="'+n+'"\\s+content="[^"]*"\\s*>'),()=>'<meta '+a+'="'+n+'" content="'+esc(v)+'">');
 }
 return html;
}

export function enhanceHome(html,l,css){
 const d=H[l];
 html=metadata(html,d.title,d.desc);
 html=html.replace(/<link rel="alternate"[^>]*>/g,"");
 html=html.replace("</head>",()=>altTags()+'<style>'+css+'</style></head>');
 if(l==="cn"){
  const canonical=ORIGIN+"/zh-cn";
  html=html.replace(/<html\b[^>]*>/,'<html lang="zh-Hans" data-cur="cn" data-avail="en">');
  html=html.replace(/<link rel="canonical"[^>]*>/,'<link rel="canonical" href="'+canonical+'">');
  html=html.replace(/<meta property="og:url" content="[^"]*">/,'<meta property="og:url" content="'+canonical+'">');
  html=html.replace(/<meta property="og:locale" content="[^"]*">/,'<meta property="og:locale" content="zh_CN">');
  html=html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,"");
  const ld={"@context":"https://schema.org","@type":"WebPage",name:d.title,description:d.desc,url:canonical,inLanguage:"zh-Hans"};
  html=html.replace("</head>",()=>'<script type="application/ld+json">'+JSON.stringify(ld)+'<\/script></head>');
  html=html.replace(/<header\b[\s\S]*?<\/header>/,()=>'<header class="nav"><a class="brand" href="/zh-cn">▦ PixelSnap</a><nav><a href="/zh-cn/app">'+esc(d.open)+'</a><a href="/zh-cn/guides">'+esc(d.guides)+'</a><a href="/zh-cn/pricing">'+esc(d.pricing)+'</a></nav></header>');
  html=html.replace(/<main\b[\s\S]*?<\/main>/,()=>'<main><section class="card prose"><h1>'+esc(d.h)+'</h1><p class="lead">'+esc(d.intro)+'</p></section>'+section(l)+'</main>');
  const contact=html.match(/<a\b[^>]*href="mailto:[^"]*"[^>]*>[\s\S]*?<\/a>/i);
  html=html.replace(/<footer\b[\s\S]*?<\/footer>/,()=>'<footer><p>© 2026 PixelSnap · <a href="/zh-cn/pricing">'+esc(d.pricing)+'</a> · <a href="/zh-cn/privacy">'+esc(d.privacy)+'</a></p><p>'+esc(d.local)+'</p>'+(contact?'<p>'+esc(d.contact)+' '+contact[0]+'</p>':'')+'</footer>');
  html=html.replace(/<script src="\/static\/(?:app|i18n-[a-z]+)\.js"[^>]*><\/script>/g,"");
 }else{
  // Place the practical workflow before the existing pricing comparison when possible.
  const price=/<h2>(?:Free vs Pro|免費版 vs Pro)<\/h2>/;
  const m=html.match(price);
  const start=m?html.lastIndexOf("<section",m.index):-1;
  if(start>=0)html=html.slice(0,start)+section(l)+html.slice(start);
  else html=html.replace("</main>",()=>section(l)+"</main>");
 }
 return html.replace("</body>",'<script src="/static/seo-dec28.js" defer><\/script></body>');
}

export function updateHomeSitemap(xml){
 xml=xml.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
  const loc=(entry.match(/<loc>(.*?)<\/loc>/)||[])[1];
  if(!homeLangs.some(([,p])=>loc===ORIGIN+p))return entry;
  entry=entry.replace(/<xhtml:link\b[^>]*\/>/g,"");
  if(["/","/zh-tw"].some(p=>loc===ORIGIN+p))entry=entry.replace(/<lastmod>.*?<\/lastmod>/,"<lastmod>2026-12-28</lastmod>");
  return entry.replace("</url>",()=>homeLangs.map(([l,p])=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+ORIGIN+p+'"/>').join("")+'<xhtml:link rel="alternate" hreflang="x-default" href="'+ORIGIN+'/"/></url>');
 });
 const added='<url><loc>'+ORIGIN+'/zh-cn</loc><lastmod>2026-12-28</lastmod>'+
 homeLangs.map(([l,p])=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+ORIGIN+p+'"/>').join("")+
 '<xhtml:link rel="alternate" hreflang="x-default" href="'+ORIGIN+'/"/></url>';
 return xml.replace("</urlset>",()=>added+"</urlset>");
}

export const relatedPaths=new Set([
"/ai-pixel-art-fix","/zh-tw/ai-pixel-art-fix","/pixel-art-integer-scaling","/sprite-sheet-maker",
"/image-to-pixel-art","/cga-palette-pixel-art","/pixel-art-dithering","/ai-pixel-art-too-many-colors",
"/pixel-art-grid-detection","/pico-8-palette-converter"
]);
export function addRelated(html,l,data){
 const u=data.ui[l];
 const links=[E,M].map(p=>'<li><a href="'+prefix[l]+p+'">'+esc(data.pages[p.slice(1)][l].h)+'</a></li>').join("");
 return html.replace("</article>",()=>'<section class="psx" id="psx-related"><h2>'+esc(H[l].related)+'</h2><ul>'+links+'</ul></section></article>');
}
