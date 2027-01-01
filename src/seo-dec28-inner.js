// Additional trilingual PixelSnap guides. Existing routes and APIs remain in worker.js.
import original from "./worker.js";
import { PALETTES } from "./landing.js";
import DATA from "./seo-dec28-data.js";
import { enhanceHome, updateHomeSitemap, relatedPaths, addRelated } from "./seo-dec28-home.js";

const ORIGIN = "https://pixelsnap.indiepixeltools.com";
const E = "endesga-32-palette-pixel-art";
const M = "pixel-art-mixels";
const LANGS = {
  en: {prefix:"", html:"en", name:"English", og:"en_US"},
  zh: {prefix:"/zh-tw", html:"zh-Hant-TW", name:"繁體中文", og:"zh_TW"},
  cn: {prefix:"/zh-cn", html:"zh-Hans", name:"简体中文", og:"zh_CN"}
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pathFor = (l,p) => LANGS[l].prefix + p;
const alternates = p => Object.keys(LANGS).map(l => '<link rel="alternate" hreflang="' + LANGS[l].html + '" href="' + ORIGIN + pathFor(l,p) + '">').join("") +
  '<link rel="alternate" hreflang="x-default" href="' + ORIGIN + p + '">';
const CSS = DATA.css;

function setMeta(html,title,desc) {
  html=html.replace(/<title>[\s\S]*?<\/title>/,()=>"<title>"+esc(title)+"</title>");
  for(const [attr,name,value] of [
    ["name","description",desc],["property","og:title",title],["property","og:description",desc],
    ["name","twitter:title",title],["name","twitter:description",desc]
  ]) {
    const re=new RegExp('<meta\\s+'+attr+'="'+name+'"\\s+content="[^"]*"\\s*>');
    html=html.replace(re,()=>'<meta '+attr+'="'+name+'" content="'+esc(value)+'">');
  }
  return html;
}
function switcher(l,p) {
  return '<nav class="psx psx-langs" aria-label="'+esc(DATA.ui[l].language)+'">'+
    Object.keys(LANGS).map(k=>'<a data-psx-lang="'+k+'" lang="'+LANGS[k].html+'" hreflang="'+LANGS[k].html+'" href="'+pathFor(k,p)+'"'+(k===l?' aria-current="page"':'')+'>'+LANGS[k].name+'</a>').join("")+'</nav>';
}
function paletteList() {
  return '<ul class="sw">'+PALETTES.endesga32.map(h=>'<li><i style="background:#'+h+'"></i><code>#'+h.toUpperCase()+'</code></li>').join("")+'</ul>';
}
function ramp(colors) {
  return '<div class="psx-ramp">'+colors.map(c=>{
    const rgb=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));
    const lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    return '<span style="background:#'+c+';color:'+(lum>.179?'#000000':'#ffffff')+'">#'+c.toUpperCase()+'</span>';
  }).join("")+'</div>';
}
function illustration(l) {
  const u=DATA.ui[l];
  let s='<figure><svg viewBox="0 0 640 190" role="img" aria-label="'+esc(u.diagram)+'"><rect width="640" height="190" fill="#120e2c"/>';
  const colors=["#3e2731","#be4a2f","#f77622","#fee761","#63c74d","#265c42"];
  s+='<text x="20" y="25" fill="#ece8f5" font-size="16">'+esc(u.uneven)+'</text>';
  let x=20;
  [35,70,35,70,70,35].forEach((w,i)=>{s+='<rect x="'+x+'" y="38" width="'+w+'" height="58" fill="'+colors[i]+'"/>';x+=w;});
  s+='<text x="20" y="119" fill="#ece8f5" font-size="16">'+esc(u.even)+'</text>';
  colors.forEach((c,i)=>{s+='<rect x="'+(20+i*52)+'" y="130" width="52" height="45" fill="'+c+'"/>';});
  s+='<text x="365" y="72" fill="#ece8f5" font-size="16">1×, 2×, 1×, 2×…</text><text x="365" y="157" fill="#ece8f5" font-size="16">2×, 2×, 2×, 2×…</text></svg><figcaption>'+esc(u.diagram)+'</figcaption></figure>';
  return s;
}
function field(id,label,value,type="text") {
  return '<label for="'+id+'">'+esc(label)+'<input id="'+id+'" type="'+type+'" value="'+value+'"'+(type==="number"?' min="1" max="16384" step="1"':' maxlength="7" spellcheck="false"')+'></label>';
}
function additions(slug,l) {
  const u=DATA.ui[l];
  let s='<div class="psx" id="practical-guide">';
  if(slug===E) {
    s+='<h2>'+esc(u.ramps)+'</h2><p>'+esc(u.rampsText)+'</p>';
    const ramps=[
      [u.earth,["3e2731","733e39","b86f50","d77643","e4a672","ead4aa"]],
      [u.green,["193c3e","265c42","3e8948","63c74d"]],
      [u.cool,["181425","262b44","3a4466","5a6988","8b9bb4","c0cbdc"]]
    ];
    for(const [name,colors] of ramps) s+='<h3>'+esc(name)+'</h3>'+ramp(colors);
    s+='<h2>'+esc(u.find)+'</h2><p>'+esc(u.findText)+'</p><div class="psx-tool" id="psx-tool" data-kind="palette"><div class="psx-fields">'+field("psx-color",u.color,"#D08050")+'</div><p class="psx-result" id="psx-result" role="status" aria-live="polite"></p></div>';
  } else {
    s+='<h2>'+esc(u.compare)+'</h2>'+illustration(l)+'<p>'+esc(u.scaleText)+'</p>';
    s+='<div class="psx-tool" id="psx-tool" data-kind="scale"><div class="psx-fields">'+
      field("psx-w",u.width,"32","number")+field("psx-h",u.height,"32","number")+
      field("psx-aw",u.availableW,"320","number")+field("psx-ah",u.availableH,"180","number")+
      '</div><p class="psx-result" id="psx-result" role="status" aria-live="polite"></p></div>';
  }
  const other=slug===E?M:E;
  const tool=LANGS[l].prefix;
  s+='<h2>'+esc(u.products)+'</h2><p>'+esc(u.productsText)+'</p><div class="psx-products">';
  s+='<section><h3>PixelSnap Pro</h3><p>'+esc(slug===E?u.proPalette:u.proScale)+'</p><p><a class="psx-btn" href="'+tool+'/pricing">'+esc(u.pricing)+'</a></p></section>';
  s+='<section><h3>BrandKit Studio</h3><p>'+esc(u.brand)+'</p><p><a href="https://wuyoung.gumroad.com/l/brandkit-studio" rel="noopener">'+esc(u.brandLink)+'</a></p></section>';
  s+='<section><h3>CaptionSync Studio</h3><p>'+esc(u.caption)+'</p><p><a href="https://wuyoung.gumroad.com/l/captionsync-studio" rel="noopener">'+esc(u.captionLink)+'</a></p></section></div>';
  s+='<p><a href="'+pathFor(l,"/"+other)+'">'+esc(DATA.pages[other][l].h)+'</a></p>';
  s+='<p>'+esc(u.updated)+' <a href="https://junwen0521.itch.io/">Zhang Jun Wen</a></p>';
  s+='<script type="application/json" id="psx-data">'+JSON.stringify({u:{closest:u.closest,invalidColor:u.invalidColor,invalidScale:u.invalidScale,tooSmall:u.tooSmall,scaleResult:u.scaleResult},palette:PALETTES.endesga32}).replace(/</g,"\\u003c")+'<\/script></div>';
  return s;
}
function chineseArticle(slug,l) {
  const d=DATA.pages[slug][l],u=DATA.ui[l];
  const prefix=LANGS[l].prefix;
  const preset=slug===E?"?palette=endesga32":"";
  let s='<article class="card prose guide"><nav class="crumbs" aria-label="'+esc(u.breadcrumb)+'"><a href="'+(l==="cn"?"/zh-cn":(prefix||"/"))+'">PixelSnap</a> › <a href="'+prefix+'/guides">'+esc(u.guides)+'</a></nav>';
  s+='<h1>'+esc(d.h)+'</h1><p class="lead">'+esc(d.intro)+'</p>';
  s+='<p><a class="psx-btn" href="'+prefix+'/app'+preset+'">'+esc(u.open)+'</a></p>';
  if(slug===E) s+='<h2>'+esc(u.allColors)+'</h2>'+paletteList()+'<p>'+esc(u.paletteCredit)+'</p>';
  for(const [h,p] of d.base) s+='<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>';
  return s+'</article>';
}
function renderGuide(html,slug,l) {
  const d=DATA.pages[slug][l],u=DATA.ui[l],p="/"+slug;
  html=setMeta(html,d.title,d.desc);
  const canonical=ORIGIN+pathFor(l,p);
  html=html.replace(/<link rel="(?:canonical|alternate)"[^>]*>/g,"");
  html=html.replace("</head>",()=>'<link rel="canonical" href="'+canonical+'">'+alternates(p)+'<style>'+CSS+'</style></head>');
  html=html.replace(/<meta property="og:url" content="[^"]*">/,()=>'<meta property="og:url" content="'+canonical+'">');
  html=html.replace(/<meta property="og:locale" content="[^"]*">/,()=>'<meta property="og:locale" content="'+LANGS[l].og+'">');
  const ld=[
    {"@context":"https://schema.org","@type":"Article",headline:d.h,description:d.desc,inLanguage:LANGS[l].html,mainEntityOfPage:canonical,dateModified:"2026-12-28",author:{"@type":"Person",name:"Zhang Jun Wen",url:"https://junwen0521.itch.io/"}},
    {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
      {"@type":"ListItem",position:1,name:"PixelSnap",item:ORIGIN+"/"},
      {"@type":"ListItem",position:2,name:u.guides,item:ORIGIN+LANGS[l].prefix+"/guides"},
      {"@type":"ListItem",position:3,name:d.h,item:canonical}]}
  ];
  html=html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,"");
  html=html.replace("</head>",()=>'<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,"\\u003c")+'<\/script></head>');
  if(l!=="en") {
    html=html.replace(/<html\b[^>]*>/,'<html lang="'+LANGS[l].html+'" data-cur="'+(l==="zh"?"zh":"cn")+'" data-avail="en">');
    html=html.replace(/<article\b[\s\S]*?<\/article>/,()=>chineseArticle(slug,l));
    const pre=LANGS[l].prefix;
    const header='<header class="nav"><a class="brand" href="'+(l==="cn"?"/zh-cn":(pre||"/"))+'">▦ PixelSnap</a><nav><a href="'+pre+'/app">'+esc(u.open)+'</a><a href="'+pre+'/guides">'+esc(u.guides)+'</a><a href="'+pre+'/pricing">'+esc(u.pricingShort)+'</a></nav></header>';
    html=html.replace(/<header\b[\s\S]*?<\/header>/,()=>header);
    // Preserve the existing contact link without storing a contact address in this module.
    const contact=html.match(/<a\b[^>]*href="mailto:[^"]*"[^>]*>[\s\S]*?<\/a>/i);
    const footer='<footer><p>© 2026 PixelSnap · <a href="'+pre+'/pricing">'+esc(u.pricingShort)+'</a> · <a href="'+pre+'/guides">'+esc(u.guides)+'</a> · <a href="'+pre+'/privacy">'+esc(u.privacy)+'</a></p><p>'+esc(u.local)+'</p>'+(contact?'<p>'+esc(u.contact)+' '+contact[0]+'</p>':'')+'</footer>';
    html=html.replace(/<footer\b[\s\S]*?<\/footer>/,()=>footer);
    html=html.replace(/<script src="\/static\/(?:app|i18n-[a-z]+)\.js"[^>]*><\/script>/g,"");
  } else {
    html=html.replace(/<h1>[\s\S]*?<\/h1>/,()=>"<h1>"+esc(d.h)+"</h1>");
    const menu='<details class="langmenu"><summary aria-label="Language">🌐 English</summary><ul>'+
      '<li><a href="/zh-tw'+p+'" lang="zh-Hant-TW">繁體中文</a></li><li><a href="/zh-cn'+p+'" lang="zh-Hans">简体中文</a></li>'+
      '<li><a href="/ja" lang="ja">日本語</a></li><li><a href="/es" lang="es">Español</a></li><li><a href="/pt-br" lang="pt-BR">Português (Brasil)</a></li><li><a href="/de" lang="de">Deutsch</a></li></ul></details>';
    html=html.replace(/<details class="langmenu">[\s\S]*?<\/details>/,()=>menu);
  }
  html=html.replace(/<h1>[\s\S]*?<\/h1>/,m=>switcher(l,p)+m);
  const marker='<p class="ctabox">';
  if(l==="en"&&html.includes(marker)) html=html.replace(marker,()=>additions(slug,l)+marker);
  else html=html.replace("</article>",()=>additions(slug,l)+"</article>");
  html=html.replace("</body>",'<script src="/static/seo-dec28.js" defer><\/script></body>');
  return html;
}
function featured(l) {
  const u=DATA.ui[l];
  return '<section class="'+(l==="en"||l==="zh"?"psx":"")+'"><h2>'+esc(u.featured)+'</h2><ul>'+
    [E,M].map(s=>'<li><a href="'+pathFor(l,"/"+s)+'">'+esc(DATA.pages[s][l].h)+'</a></li>').join("")+'</ul></section>';
}
function sitemapEntry(s,l) {
  return "<url><loc>"+ORIGIN+pathFor(l,"/"+s)+"</loc><lastmod>2026-12-28</lastmod>"+
    Object.keys(LANGS).map(k=>'<xhtml:link rel="alternate" hreflang="'+LANGS[k].html+'" href="'+ORIGIN+pathFor(k,"/"+s)+'"/>').join("")+
    '<xhtml:link rel="alternate" hreflang="x-default" href="'+ORIGIN+"/"+s+'"/></url>';
}
function sitemap(xml) {
  const changed=new Set();
  for(const [p,v] of Object.entries(DATA.meta)) for(const l of Object.keys(v)) changed.add(ORIGIN+pathFor(l,p));
  for(const s of [E,M]) changed.add(ORIGIN+"/"+s);
  xml=xml.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
    const loc=(entry.match(/<loc>(.*?)<\/loc>/)||[])[1];
    if(!changed.has(loc)) return entry;
    for(const s of [E,M]) if(loc===ORIGIN+"/"+s) return sitemapEntry(s,"en");
    return entry.replace(/<lastmod>.*?<\/lastmod>/,"<lastmod>2026-12-28</lastmod>");
  });
  let added="";
  for(const s of [E,M]) for(const l of ["zh","cn"]) added+=sitemapEntry(s,l);
  return updateHomeSitemap(xml.replace("</urlset>",()=>added+"</urlset>"));
}

export default {
  async fetch(req,env,ctx) {
    const url=new URL(req.url);
    if(req.method!=="GET"&&req.method!=="HEAD") return original.fetch(req,env,ctx);
    const p=url.pathname;
    if(p==="/static/seo-dec28.js") return new Response(req.method==="HEAD"?null:DATA.client,{headers:{"content-type":"application/javascript; charset=utf-8","cache-control":"public, max-age=300","x-content-type-options":"nosniff"}});
    const match=p.match(/^(?:\/(zh-tw|zh-cn))?\/(endesga-32-palette-pixel-art|pixel-art-mixels)$/);
    let l="en", base=p;
    for(const k of ["zh","cn"]) {
      if(p===LANGS[k].prefix||p.startsWith(LANGS[k].prefix+"/")){l=k;base=p.slice(LANGS[k].prefix.length)||"/";break;}
    }
    const isGuide=!!match;
    const isMeta=!!(DATA.meta[base]&&DATA.meta[base][l]);
    const isHome=l==="en"?p==="/":p===LANGS[l].prefix;
    const isHub=base==="/guides"&&(l==="en"||l==="zh");
    const otherHome=["/ja","/es","/pt-br","/de"].includes(p);
    if(!isGuide&&!isMeta&&!relatedPaths.has(p)&&p!=="/sitemap.xml"&&!isHome&&!otherHome) return original.fetch(req,env,ctx);

    let response;
    if(isGuide&&l!=="en") {
      const source=new URL("/"+match[2]+url.search,url.origin);
      response=await original.fetch(new Request(source.href,{method:"GET",headers:req.headers}),env,ctx);
    } else if(isHome&&l==="cn") {
      response=await original.fetch(new Request(new URL("/",url.origin).href,{method:"GET",headers:req.headers}),env,ctx);
    } else response=await original.fetch(req,env,ctx);
    if(!response.ok) return response;
    let html=await response.text();
    if(p==="/sitemap.xml") html=sitemap(html);
    else if(isGuide) html=renderGuide(html,match[2],l);
    else {
      if(isMeta){const m=DATA.meta[base][l];html=setMeta(html,m[0],m[1]);}
      if(isHub) html=html.replace("</article>",()=>featured(l)+"</article>");
      else if(isHome) html=enhanceHome(html,l,CSS);
      else if(otherHome) html=html.replace("</head>",'<link rel="alternate" hreflang="zh-Hans" href="'+ORIGIN+'/zh-cn"></head>');
      else if(relatedPaths.has(p)) html=addRelated(html,l,DATA);
    }
    const headers=new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    return new Response(req.method==="HEAD"?null:html,{status:response.status,statusText:response.statusText,headers});
  }
};
