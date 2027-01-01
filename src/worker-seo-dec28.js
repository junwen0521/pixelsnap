import { withNeonTheme } from "./neon-theme.js";
// Simplified Chinese routes and consistent language selection across PixelSnap.
import inner from "./seo-dec28-inner.js";
import { PUBLIC_PATHS, langsOf, HEAD_JS } from "./pages.js";
import { toSimplified } from "./seo-dec28-convert.js";
import APP_CN from "./seo-dec28-app-cn.js";
import CJK_CN from "./seo-dec28-cjk-cn.js";

const ORIGIN="https://pixelsnap.indiepixeltools.com";
const CUSTOM=new Set(["/endesga-32-palette-pixel-art","/pixel-art-mixels"]);
const PREFIX={en:"",zh:"/zh-tw",cn:"/zh-cn",ja:"/ja",es:"/es",pt:"/pt-br",de:"/de"};
const NAMES={en:["en","English"],zh:["zh-Hant-TW","繁體中文"],cn:["zh-Hans","简体中文"],ja:["ja","日本語"],es:["es","Español"],pt:["pt-BR","Português (Brasil)"],de:["de","Deutsch"]};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function split(p){
 for(const [l,pre] of Object.entries(PREFIX)){
  if(pre&&(p===pre||p.startsWith(pre+"/")))return {l,base:p.slice(pre.length)||"/"};
 }
 return {l:"en",base:p};
}
function available(base){
 if(!PUBLIC_PATHS.includes(base)&&base!=="/success")return [];
 const a=[...langsOf(base)];
 if(CUSTOM.has(base)&&!a.includes("zh"))a.push("zh");
 if(a.includes("zh"))a.push("cn");
 return a;
}
function localized(l,base){return PREFIX[l]+(base==="/"&&PREFIX[l]?"":base);}
function noindex(html){return /<meta name="robots" content="[^"]*noindex/i.test(html);}

function menu(l,base){
 const have=available(base);
 const items=Object.keys(NAMES).filter(k=>k!==l).map(k=>{
  const exact=have.includes(k);
  return '<li><a class="lang" data-lang="'+k+'" lang="'+NAMES[k][0]+'" href="'+esc(localized(k,exact?base:"/"))+'"'+(exact?' hreflang="'+NAMES[k][0]+'"':'')+'>'+NAMES[k][1]+'</a></li>';
 }).join("");
 const labels={en:"Language",zh:"選擇語言",cn:"选择语言",ja:"言語を選択",es:"Elegir idioma",pt:"Escolher idioma",de:"Sprache wählen"};
 return '<details class="langmenu"><summary aria-label="'+labels[l]+'">🌐 '+NAMES[l][1]+'</summary><ul>'+items+'</ul></details>';
}

function convertHtml(html){
 // Keep the Japanese legal page's original name and the language switcher's labels.
 return html.split(/(<a\b[^>]*\blang="ja"[^>]*>[\s\S]*?<\/a>)/g).map((part,i)=>i%2?part:toSimplified(part)).join("");
}

function rewriteSimplifiedUrls(html){
 return html.replace(/(https:\/\/pixelsnap\.indiepixeltools\.com)?\/zh-tw(?=\/|["'#?\s<]|$)/g,(_,origin)=>(origin||"")+"/zh-cn");
}

function localizeLinks(html,l){
 if(l==="en")return html;
 return html.replace(/<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g,(whole,before,href,after,text)=>{
  const attrs=before+" "+after;
  if(/\bdata-(?:psx-lang|lang)=/.test(attrs)||/\bclass="lang"/.test(attrs))return whole;
  if(!href.startsWith("/")||href.startsWith("//"))return whole;
  const m=href.match(/^([^?#]*)(.*)$/);
  const dest=split(m[1]);
  if(dest.l!=="en"||!available(dest.base).includes(l))return whole;
  const clean=(s)=>s.replace(/\s+hreflang="en"/g,"");
  const label=/\bhreflang="en"/.test(attrs)?text.replace(/ \(EN\)$/,""):text;
  return '<a'+clean(before)+'href="'+localized(l,dest.base)+m[2]+'"'+clean(after)+'>'+label+'</a>';
 });
}

const MAP=Object.fromEntries([...PUBLIC_PATHS,"/success"].map(p=>[p,available(p)]));
const LANG_JS="(() => {\n \"use strict\";\n const P=/*PREFIX*/;\n const MAP=/*MAP*/;\n const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);\n const store={\n  get(){try{return localStorage.getItem(\"ps_lang\");}catch(_){return null;}},\n  set(v){try{localStorage.setItem(\"ps_lang\",v);}catch(_){}}\n };\n function split(p){\n  p=p.replace(/\\/+$/,\"\")||\"/\";\n  for(const l of Object.keys(P)){\n   const pre=P[l];\n   if(pre&&(p===pre||p.startsWith(pre+\"/\")))return {l,base:p.slice(pre.length)||\"/\"};\n  }\n  return {l:\"en\",base:p};\n }\n function target(l,base){return P[l]+(base===\"/\"&&P[l]?\"\":base);}\n function has(l,base){return own(P,l)&&own(MAP,base)&&MAP[base].includes(l);}\n const current=split(location.pathname);\n const saved=store.get();\n if(current.l===\"en\"){\n  let want=saved&&own(P,saved)?saved:null;\n  if(!want){\n   const n=((navigator.languages&&navigator.languages[0])||navigator.language||\"\").toLowerCase();\n   if(n.startsWith(\"zh\"))want=/^zh-(tw|hk|mo|hant)/.test(n)?\"zh\":\"cn\";\n   else if(own(P,n.slice(0,2)))want=n.slice(0,2);\n  }\n  if(want&&want!==\"en\"&&has(want,current.base)){\n   location.replace(target(want,current.base)+location.search+location.hash);\n   return;\n  }\n }else if(has(current.l,current.base)){\n  // A localized URL displays the language it names and becomes the current choice.\n  store.set(current.l);\n }\n\n function handle(e){\n  const a=e.target&&e.target.closest&&e.target.closest(\"a[href]\");\n  if(!a)return;\n  let u;\n  try{u=new URL(a.getAttribute(\"href\"),location.href);}catch(_){return;}\n  if(u.origin!==location.origin)return;\n  const chosen=a.getAttribute(\"data-psx-lang\")||a.getAttribute(\"data-lang\");\n  if(chosen&&own(P,chosen)){\n   store.set(chosen);\n   const dest=split(u.pathname);\n   if(current.base===\"/app\"&&dest.base===\"/app\"){\n    if(!u.search)u.search=location.search;\n    a.setAttribute(\"href\",u.pathname+u.search+u.hash);\n   }\n   return;\n  }\n  const dest=split(u.pathname);\n  let lang=current.l;\n  if(!has(lang,current.base)){\n   const s=store.get();\n   if(s&&own(P,s))lang=s;\n  }\n  if(lang!==\"en\"&&dest.l===\"en\"&&has(lang,dest.base)){\n   u.pathname=target(lang,dest.base);\n   a.setAttribute(\"href\",u.pathname+u.search+u.hash);\n  }\n }\n document.addEventListener(\"click\",handle,true);\n document.addEventListener(\"auxclick\",handle,true);\n})();".replace("/*PREFIX*/",()=>JSON.stringify(PREFIX)).replace("/*MAP*/",()=>JSON.stringify(MAP));

function sitemap(xml){
 const existing=new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
 const tag=(hl,l,base)=>'<xhtml:link rel="alternate" hreflang="'+hl+'" href="'+ORIGIN+localized(l,base)+'"/>';
 xml=xml.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
  const loc=(entry.match(/<loc>(.*?)<\/loc>/)||[])[1];
  if(!loc)return entry;
  const {base}=split(new URL(loc).pathname);
  if(!available(base).includes("cn")||entry.includes('hreflang="zh-Hans"'))return entry;
  let add=tag("zh-Hans","cn",base);
  if(!entry.includes('hreflang="en"'))add=tag("en","en",base)+add;
  if(!entry.includes('hreflang="x-default"'))add+=tag("x-default","en",base);
  return entry.replace("</url>",()=>add+"</url>");
 });
 let added="";
 for(const base of PUBLIC_PATHS){
  if(!available(base).includes("cn"))continue;
  const loc=ORIGIN+localized("cn",base);
  if(existing.has(loc))continue;
  added+="<url><loc>"+loc+"</loc><lastmod>2026-12-28</lastmod>"+
   available(base).map(l=>tag(NAMES[l][0],l,base)).join("")+tag("x-default","en",base)+"</url>";
 }
 return xml.replace("</urlset>",()=>added+"</urlset>");
}

function result(response,body,req){
 const headers=new Headers(response.headers);
 headers.delete("content-length");
 headers.delete("content-encoding");
 return new Response(req.method==="HEAD"?null:body,{status:response.status,statusText:response.statusText,headers});
}

const existingWorker = {
 async fetch(req,env,ctx){
  const url=new URL(req.url),p=url.pathname;
  if(req.method!=="GET"&&req.method!=="HEAD")return inner.fetch(req,env,ctx);
  const assets={
   "/static/seo-dec28-language.js":()=>[LANG_JS,"application/javascript; charset=utf-8"],
   "/static/seo-dec28-app-cn.js":()=>[APP_CN,"application/javascript; charset=utf-8"],
   "/static/cjk-cn.json":()=>[JSON.stringify(CJK_CN),"application/json; charset=utf-8"]
  };
  if(own(assets,p)){
   const [body,type]=assets[p]();
   return new Response(req.method==="HEAD"?null:body,{headers:{"content-type":type,"cache-control":"public, max-age=300","x-content-type-options":"nosniff"}});
  }
  if(p==="/api/checkout"){
   const response=await inner.fetch(req,env,ctx);
   let cn=url.searchParams.get("lang")==="cn";
   if(!cn){
    try{cn=split(new URL(req.headers.get("referer")||"").pathname).l==="cn";}catch(_){}
   }
   if(!cn||req.method==="HEAD")return response;
   const data=await response.clone().json();
   if(typeof data.message!=="string")return response;
   if(data.message==="The Pro pass is not available")data.message="Pro 通行证目前不可用。";
   else if(data.message.startsWith("Checkout is coming soon"))data.message="付款功能即将开放。";
   else data.message=toSimplified(data.message);
   return result(response,JSON.stringify(data),req);
  }
  if(p.startsWith("/api/")||p.startsWith("/static/")||p.startsWith("/samples/"))return inner.fetch(req,env,ctx);

  const {l,base}=split(p);
  const generic=l==="cn"&&base!=="/"&&!CUSTOM.has(base)&&!p.endsWith("/");
  let response;
  if(generic){
   if(!available(base).includes("cn")){
    const source=new URL("/zh-tw/__missing__",url.origin);
    response=await inner.fetch(new Request(source.href,{method:"GET",headers:req.headers}),env,ctx);
   }else{
    const source=new URL(localized("zh",base)+url.search,url.origin);
    response=await inner.fetch(new Request(source.href,{method:"GET",headers:req.headers}),env,ctx);
   }
  }else{
   response=await inner.fetch(req.method==="HEAD"?new Request(req.url,{method:"GET",headers:req.headers}):req,env,ctx);
  }
  const type=response.headers.get("content-type")||"";
  if(p==="/sitemap.xml"&&response.ok)return result(response,sitemap(await response.text()),req);
  if(!type.includes("text/html")){
   if(response.status>=300&&response.status<400||response.status===204||response.status===304)return response;
   return result(response,await response.arrayBuffer(),req);
  }
  let html=await response.text();
  if(!response.ok&&!generic)return result(response,html,req);
  const originalScript="<script>"+HEAD_JS+"<\/script>";
  const languageScript='<script src="/static/seo-dec28-language.js"><\/script>';
  html=html.includes(originalScript)?html.replace(originalScript,()=>languageScript):html.replace("</head>",()=>languageScript+"</head>");

  if(generic){
   html=rewriteSimplifiedUrls(convertHtml(html));
   html=html.replace(/<html\b[^>]*>/,'<html lang="zh-Hans" data-cur="cn" data-avail="'+available(base).join(",")+'">');
   html=html.replace(/<meta property="og:locale" content="[^"]*">/,'<meta property="og:locale" content="zh_CN">');
   html=html.replace(/<link rel="alternate"[^>]*>/g,"");
   if(response.ok&&!noindex(html)){
    const tags=available(base).map(k=>'<link rel="alternate" hreflang="'+NAMES[k][0]+'" href="'+ORIGIN+localized(k,base)+'">').join("")+
      '<link rel="alternate" hreflang="x-default" href="'+ORIGIN+localized("en",base)+'">';
    html=html.replace("</head>",()=>tags+"</head>");
   }
   html=html.replace(/("inLanguage"\s*:\s*")zh-(?:TW|Hant-TW)(")/g,(_,a,b)=>a+"zh-Hans"+b);
   html=html.replace(/<script src="\/static\/app\.js"[^>]*><\/script>/,'<script src="/static/seo-dec28-app-cn.js" defer><\/script>');
   // Existing sample PDFs remain available; identify their language explicitly.
   html=html.replace(/(<a\b[^>]*href="\/samples\/[^"]*-zh\.pdf"[^>]*>)([^<]+)(<\/a>)/g,(_,a,text,b)=>a+text+"（繁体中文 PDF）"+b);
  }

  if(response.ok&&available(base).includes(l)){
   html=html.replace(/<html\b[^>]*>/,tag=>tag.replace(/data-avail="[^"]*"/,'data-avail="'+available(base).join(",")+'"'));
   html=html.replace(/<body\b[^>]*>/,tag=>tag.replace(/data-langs="[^"]*"/,'data-langs="'+available(base).join(",")+'"'));
   if(/<details class="langmenu">[\s\S]*?<\/details>/.test(html)){
    html=html.replace(/<details class="langmenu">[\s\S]*?<\/details>/,()=>menu(l,base));
   }else{
    html=html.replace("</nav></header>",()=>menu(l,base)+"</nav></header>");
   }
   if(available(base).includes("cn")&&!noindex(html)&&!/<link rel="alternate" hreflang="zh-Hans"/.test(html)){
    let tags='<link rel="alternate" hreflang="zh-Hans" href="'+ORIGIN+localized("cn",base)+'">';
    if(!/<link rel="alternate" hreflang="en"/.test(html))tags='<link rel="alternate" hreflang="en" href="'+ORIGIN+localized("en",base)+'">'+tags;
    if(!/<link rel="alternate" hreflang="x-default"/.test(html))tags+='<link rel="alternate" hreflang="x-default" href="'+ORIGIN+localized("en",base)+'">';
    html=html.replace("</head>",()=>tags+"</head>");
   }
   html=localizeLinks(html,l);
  }else if(!response.ok&&l!=="en"){
   html=localizeLinks(html,l);
  }
  return result(response,html,req);
 }
};

export default withNeonTheme(existingWorker);
