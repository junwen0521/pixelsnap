// Neon arcade presentation. Only HTML presentation and dedicated static assets are changed.
import ASSETS from "./neon-assets.js";
import CSS from "./neon-style.js";

const decoded=new Map();
function bytes(path){
 if(!decoded.has(path)){
  const bin=atob(ASSETS[path].data);
  const arr=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
  decoded.set(path,arr);
 }
 return decoded.get(path);
}
const icon=name=>'<span class="ps-icon ps-'+name+'" aria-hidden="true"></span>';
function decorate(html){
 html=html.replace("</head>",()=>'<link rel="stylesheet" href="/static/neon/theme-v7.css"></head>');
 html=html.replace(/(<a class="brand"[^>]*>)▦\s*PixelSnap<\/a>/g,(_,a)=>a+icon("logo")+'<span>PixelSnap</span></a>');
 // Replace decorative symbols only in HTML text, preserving scripts, metadata and attributes.
 return html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<head\b[^>]*>[\s\S]*?<\/head>|<[^>]+>)/gi).map((part,i)=>{
  if(i%2)return part;
  return part.replace(/🌐\s?/gu,icon("globe"))
   .replace(/🧩\s?/gu,icon("grid"))
   .replace(/🎨\s?/gu,icon("palette"))
   .replace(/🗂\uFE0F?\s?/gu,icon("stack"))
   .replace(/✔/g,icon("check"))
   .replace(/›/g,">")
   .replace(/≤/g,"&lt;=");
 }).join("");
}

const labels={
 en:["Image preview","Conversion settings","Images are processed in your browser"],
 zh:["圖片預覽","轉換設定","圖片只在瀏覽器中處理"],
 cn:["图片预览","转换设置","图片只在浏览器中处理"],
 ja:["画像プレビュー","変換設定","画像はブラウザ内で処理されます"],
 es:["Vista previa","Ajustes de conversión","Las imágenes se procesan en tu navegador"],
 pt:["Pré-visualização","Configurações de conversão","As imagens são processadas no seu navegador"],
 de:["Bildvorschau","Konvertierungseinstellungen","Bilder werden in deinem Browser verarbeitet"]
};
function presentation(html){
 const raw=(html.match(/<html\b[^>]*\blang=["']([^"']+)/i)||[])[1]||"en";
 const l=raw.toLowerCase();
 const key=l.startsWith("zh-hans")||l==="zh-cn"?"cn":l.startsWith("zh")?"zh":l.slice(0,2);
 const t=labels[key]||labels.en;
 html=html.replace("</head>",()=>'<script src="/static/neon/ui-v5.js"><\/script></head>');
 html=html.replace(/<body\b[^>]*>/i,tag=>tag+'<div class="ps-background" aria-hidden="true"><div class="ps-background-top"></div><div class="ps-background-lower"></div></div>');
 html=html.replace(/<h1 class="sr">([^<]*)<\/h1>(<div class="app">)/,(_,title,app)=>
   '<div class="ps-app-intro"><div class="ps-app-intro-title"><small aria-hidden="true">INSERT IMAGE  /  CREATE PIXELS</small><h1>'+title+'</h1></div><div class="ps-app-intro-note">'+t[2]+'</div></div>'+app);
 html=html.replace('<aside class="panel">','<aside class="panel" data-title="'+t[1]+'">');
 html=html.replace('<section class="stage">','<section class="stage" data-title="'+t[0]+'">');
 function phrases(text){
  const parts=text.split(/(?<=[、，,])|(?<= )(?=(?:or|oder|o|ou) )|(?=または)/u).filter(Boolean);
  return parts.map(part=>{
   const m=part.match(/^(\s*)(.*?)(\s*)$/s);
   if(!m[2])return part;
   return m[1]+'<span class="ps-phrase">'+m[2]+'</span>'+m[3];
  }).join("");
 }
 html=html.replace(/(<label class="drop" id="drop"><input\b[^>]*><span>)([^<]+)(<br>)/,(_,a,text,c)=>a+phrases(text)+c);
 html=html.replace(/(<input type="checkbox" id="(?:gridfix|outline)">)([^<]+)(<\/label>)/,(_,a,text,c)=>{
  const parts=text.trim().split(/(?=[（(])/);
  return a+'<span class="ps-check-text">'+parts.map(part=>'<span class="ps-phrase">'+part.trim()+'</span>').join(parts.length>1&&/[（(]/.test(text)&&!text.includes("（")?" ":"")+'</span>'+c;
 });
 return html;
}


export function withNeonTheme(worker){
 return {
  ...worker,
  async fetch(req,env,ctx){
   const p=new URL(req.url).pathname;
   if((req.method==="GET"||req.method==="HEAD")&&p.startsWith("/static/neon/")){
    const headers={"cache-control":"public, max-age=86400","x-content-type-options":"nosniff"};
    if(p==="/static/neon/theme-v1.css"||p==="/static/neon/theme-v2.css"||p==="/static/neon/theme-v3.css"||p==="/static/neon/theme-v4.css"||p==="/static/neon/theme-v5.css"||p==="/static/neon/theme-v6.css"||p==="/static/neon/theme-v7.css")return new Response(req.method==="HEAD"?null:CSS,{headers:{...headers,"content-type":"text/css; charset=utf-8"}});
    if(Object.prototype.hasOwnProperty.call(ASSETS,p))return new Response(req.method==="HEAD"?null:bytes(p),{headers:{...headers,"content-type":ASSETS[p].type}});
    return new Response("Not found",{status:404,headers});
   }
   const response=await worker.fetch(req,env,ctx);
   if(!(response.headers.get("content-type")||"").includes("text/html")||req.method==="HEAD")return response;
   const headers=new Headers(response.headers);
   headers.delete("content-length");headers.delete("content-encoding");
   return new Response(presentation(decorate(await response.text())),{status:response.status,statusText:response.statusText,headers});
  }
 };
}
