import { collection, gh, origin, notices, revised, esc } from './data.mjs';
import octicons from '@primer/octicons';

const shapes={
  globe:'<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4" ry="9.2"/><path d="M3 12h18"/>',
  moon:'<path d="M21 13.2a9.2 9.2 0 0 1-10.3-10A9.1 9.1 0 1 0 21 13.2Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M6 6 4.5 4.5M18 6l1.5-1.5M6 18l-1.5 1.5m13.5-1.5 1.5 1.5"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12q2 0 2-2V8L14 2Z"/><path d="M14 2v6h6M8 12h8m-8 4h6"/>',
  sort:'<path d="M3 5h18M3 12h13M3 19h8"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4q0-1.5-2-1.5H4.5q-2 0-2 2V13q0 2 2 2H5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  bars:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  book:'<path d="M12 6C9 4 5.3 4 2 4v15c3.6 0 7 0 10 2 3-2 6.3-2 10-2V4c-3.4 0-7 0-10 2v15"/>',
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18"/>',
  link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>'
};
export function icon(key){
  if(key==='github')return octicons['mark-github'].toSVG({class:'ico',height:20,width:20,fill:'currentColor','aria-hidden':'true'});
  return `<svg class="ico i-${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[key]}</svg>`;
}
// Three translated wave profiles.
export function mark(){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <defs><linearGradient id="blue" x1="0" y1="0" x2="0.9" y2="1"><stop stop-color="#548dfb"/><stop offset="1" stop-color="#113fc9"/></linearGradient></defs>
  <g stroke="url(#blue)" stroke-width="3.8" stroke-linecap="round">
    <path d="M3 21C12 21 12 6 20 6S29 21 36 21Q41 21 45 14"/>
    <path d="M3 31C12 31 12 16 20 16S29 31 36 31Q41 31 45 24"/>
    <path d="M3 41C12 41 12 26 20 26S29 41 36 41Q41 41 45 34"/>
  </g></svg>`;
}
export const disclosure=[
  '预印本均未署名。日期取自原稿或研究包，使用前请独立核查结论。',
  'These preprints are unsigned. Dates are from the original drafts or archives. Please verify the results independently.'
];
export function noticeParagraph(en,hero=false){
  const lang=en?'en':'zh-CN';
  return `<p${hero?' class="declaration" id="notice"':''} lang="${lang}">${esc(notices[lang])}</p>`;
}
export function reuse(en){
  const title=en?'AI assistance and reuse':'AI 辅助生成与使用声明';
  return `<aside class="reuse" aria-label="${title}" id="notice"><h2>${title}</h2>${noticeParagraph(en)}</aside>`;
}
export function head({en=false,url,title,description,structured,math=false,extra='',alternate,lang,hero=false}){
  return `<!doctype html>
<html lang="${lang||(en?'en':'zh-CN')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${origin+url}">
${alternate?`<link rel="alternate" hreflang="zh-CN" href="${origin+alternate[0]}"><link rel="alternate" hreflang="en" href="${origin+alternate[1]}"><link rel="alternate" hreflang="x-default" href="${origin+alternate[0]}">`:''}
<link rel="alternate" type="application/atom+xml" title="Mathematical Physics · Unsigned Preprints" href="/feed.xml">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/newsreader.woff2">
${hero?'<link rel="preload" as="image" imagesrcset="/assets/wave-sm.webp 840w, /assets/wave.webp 1560w" imagesizes="(max-width:730px) 94vw, 580px" href="/assets/wave.webp">':''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${origin+url}"><meta property="og:type" content="${hero||alternate?'website':'article'}">
<meta property="og:site_name" content="${collection[+en]}"><meta property="og:image" content="${origin}/assets/collection.png">
<meta property="og:image:alt" content="Mathematical Physics · An anonymous collection of AI-assisted preprints and lectures">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${extra}
${structured?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...structured}).replaceAll('<','\\u003c')}</script>`:''}
<script>try{if(localStorage.getItem('collection-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}document.documentElement.classList.add('js')</script>
${math?'<link rel="stylesheet" href="/assets/katex/katex.min.css">':''}
<link rel="stylesheet" href="/assets/site.css?v=${revised}.2">
<script defer src="/assets/site.js?v=${revised}"></script>
</head>`;
}
export function header(en=false,section='home',alternate=null){
  const home=en?'/en/':'/';
  const indexLink=alternate?.endsWith('#papers')||alternate?.startsWith('/reading/')&&section==='projects'&&!en;
  const language=en?'中文':'English',suffix=indexLink?(en?'目录':' index'):'';
  const a=(id,label,url)=>`<a href="${url}" data-nav="${id}"${section===id?' aria-current="page"':''}>${label}</a>`;
  return `<a class="skip" href="#main">${en?'Skip to content':'跳到正文'}</a>
<header class="top"><div class="shell bar">
  <a class="brand" href="${home}"><img src="/assets/mark.svg" width="39" height="39" alt=""><span>${collection[+en]}</span></a>
  <nav id="menu" aria-label="${en?'Navigation':'主导航'}">
    ${a('home',en?'Home':'首页',home)}
    ${a('papers',en?'Preprints':'预印本',home+'#papers')}
    ${a('projects',en?'Projects':'开源项目',home+'#projects')}
  </nav>
  <div class="prefs">
    <a class="language" lang="${en?'zh-CN':'en'}" href="${alternate||(en?'/':'/en/')}" aria-label="${language+suffix}">${icon('globe')}<span>${language}<span class="long-label">${suffix}</span></span></a>
    <button type="button" id="theme" class="bare js-only" aria-label="${en?'Toggle dark theme':'切换深色模式'}">${icon('moon')}${icon('sun')}</button>
    <button type="button" id="hamburger" class="bare js-only" aria-controls="menu" aria-expanded="false" aria-label="${en?'Navigation menu':'导航菜单'}">${icon('bars')}${icon('close')}</button>
  </div>
</div></header>`;
}
export function footer(en=false){
  return `<footer class="bottom"><div class="shell">
    <span>${en?'Anonymous collection · No attribution required':'匿名文集 · 无需署名'}</span>
    <a href="${gh}/math-preprints">GitHub</a><a href="/preprints.bib" download>BibTeX</a><a href="/feed.xml">Atom</a>
    <a href="#top">${en?'Back to top':'回到顶部'}</a></div></footer>`;
}
export function dialog(en){
  return `<dialog id="citation" aria-labelledby="cite-heading"><div class="dialog-content">
    <div class="heading"><h2 id="cite-heading">${en?'Bibliographic record':'无署名书目'}</h2>
      <button class="bare" data-close aria-label="${en?'Close':'关闭'}">${icon('close')}</button></div>
    <p class="note">${en?'No attribution or acknowledgment is required.':'无需署名或致谢。'}</p>
    <p class="cite-name"></p><pre tabindex="0"></pre>
    <div class="actions"><button class="btn primary" data-copy>${icon('copy')}<span>${en?'Copy BibTeX':'复制 BibTeX'}</span></button>
      <a class="btn" download="citation.bib" data-bib>${en?'Download .bib':'下载 .bib'}</a></div>
    <span class="message" role="status"></span>
  </div></dialog>`;
}
export const cite=(p,en)=>`<button type="button" class="cite js-only" aria-haspopup="dialog" data-url="${p.url}" data-title="${esc(p.title)}" data-citation="${esc(p.bib)}">${icon('book')}${en?'BibTeX':'书目'}</button><noscript><a class="cite" href="${p.url}citation.bib">BibTeX</a></noscript>`;
export function search(en,placeholder){
  return `<label class="search js-only">${icon('search')}<input type="search" id="query" autocomplete="off" aria-label="${placeholder}" placeholder="${placeholder}"><kbd>/</kbd></label>`;
}
