import {name,gh,school,email,origin,topics,esc,maths,formula,save} from './data.mjs';
import {head,header,footer,person,dialog,cite,icon,search,disclosure} from './layout.mjs';

const navText=['研究量子可积系统与量子代数，关注四维 Chern–Simons 理论中的边界条件、量子对称性与守恒荷。','I study quantum integrable systems and quantum algebra, with a focus on boundary conditions, quantum symmetries and conserved charges in four-dimensional Chern–Simons theory.'];
const projectInfo=[
  ['TopoAtlas','代数拓扑知识图志','Algebraic topology atlas','从图谱中的一个定义出发，沿着定理和证明之间的依赖关系阅读六卷讲义，对照 Lean 形式化代码。','Explore the links between definitions, theorems and proofs across six volumes, with Lean source code.','图谱','Concept graph','#/graph'],
  ['KnotLab','纽结理论实验室','Knot theory laboratory','画一张纽结图，改变交叉点的上下关系，比较 Jones 和 Alexander 多项式。','Draw a knot, change a crossing and compare the resulting Jones and Alexander polynomials.','绘图实验','Drawing lab','#draw']
];
function figure(){
  return `<div class="diagram" aria-hidden="true">
    <div class="grid-paper"></div>
    <svg viewBox="0 0 600 440" fill="none" class="guides">
      <g stroke="currentColor" stroke-width=".9" stroke-dasharray="3 5" opacity=".58">
        <path d="M122 99V315H529M326 57H513M481 126V333M201 150H554M310 277V385"/>
      </g>
      <path stroke="currentColor" stroke-width="1.2" opacity=".72" d="M70 150h12m-6-6v12M511 57h12m-6-6v12M204 347h12m-6-6v12M526 315h12m-6-6v12"/>
      <g fill="currentColor"><circle cx="122" cy="315" r="3.4"/><circle cx="481" cy="150" r="2.9"/><circle cx="310" cy="385" r="2.7"/><circle cx="122" cy="99" r="2.8"/></g>
    </svg>
    <img fetchpriority="high" width="1560" height="1040" src="/assets/wave.webp" srcset="/assets/wave-sm.webp 840w, /assets/wave.webp 1560w" sizes="(max-width:730px) 94vw, 580px" alt="">
    <span class="math-label cs">${formula(String.raw`\omega\wedge\mathrm{CS}(A)`)}</span>
    <span class="math-label algebra">${formula(String.raw`U_q(\mathfrak{g})`)}</span>
    <span class="math-label transfer">${formula(String.raw`[t(u),t(v)]=0`)}</span>
  </div>`;
}
function preprintRow(p,en){
  const title=esc(p.title),summary=esc(en?p.en:p.zh);
  return `<article class="paper-row" data-group="${p.topic[0]}" data-index="${esc([p.keywords,p.zh,p.en,p.translated,p.topic[1],p.topic[2],p.id,p.title].join(' '))}">
    <div class="dateline"><time datetime="${p.date}">${p.date.replaceAll('-','.')}</time><span>${p.topic[en?2:1]}</span></div>
    <div class="paper-copy"><h3 lang="${p.lang}"><a href="${p.url}">${title}</a></h3><p>${summary}</p></div>
    <div class="paper-links"><a class="pdf" href="${p.pdf}" aria-label="PDF · ${title}">${icon('doc')}PDF</a>${cite(p,en)}</div>
  </article>`;
}
export function home(papers,books,en){
  const i=+en,url=en?'/en/':'/',title=en?'Wentao Zeng | Mathematical Physics · Capital Normal University':'Wentao Zeng | 首都师范大学数学科学学院 · 个人学术主页';
  const description=en?`Wentao Zeng, ${school[1]}. Preprints in quantum algebra, integrable systems and boundary field theory, with PDFs and LaTeX sources.`:`Wentao Zeng，${school[0]}。${navText[0]}浏览预印本、计算检验和开源项目。`;
  const structured={'@graph':[{'@type':'ProfilePage','@id':origin+url,url:origin+url,name:title,inLanguage:en?'en':'zh-CN',mainEntity:{'@id':person['@id']}},person,
    {'@type':'ItemList',name:en?'Preprints':'预印本',itemListElement:papers.map((p,n)=>({'@type':'ListItem',position:n+1,url:origin+p.url,name:p.title}))}]};
  const groups=[['all','全部','All'],...topics];
  return `${head({en,url,title,description,structured,alternate:['/','/en/'],hero:true,math:true})}
<body id="top" class="home">
${header(en)}
<main id="main">
<section class="intro" id="home" aria-labelledby="name"><div class="shell intro-inner">
  <div class="bio">
    <p class="kicker" lang="en">Mathematics &amp; Mathematical Physics</p>
    <h1 id="name">Wentao Zeng</h1>
    <p class="school">${icon('campus')}<span>${school[i]}</span></p>
    <p class="blurb">${(en?navText[1]:'我'+navText[0]).replace(/Chern–Simons(?: 理论)?/,'<span style="white-space:nowrap">$&</span>')}</p>
    <div class="actions">
      <a class="btn primary" href="mailto:${email}">${icon('mail')}${email}</a>
      <a class="btn" href="${gh}">${icon('github')}GitHub</a>
    </div>
  </div>
  ${figure()}
</div></section>
<section class="shell archive" id="papers" aria-labelledby="paper-title">
  <div class="heading">
    <h2 id="paper-title">${en?'Preprints':'预印本'} <span id="counter" aria-live="polite" class="count">${papers.length}</span></h2>
    ${search(en,en?'Search titles and keywords':'搜索标题、关键词')}
  </div>
  <div class="filters js-only">
    <div class="tabs" role="group" aria-label="${en?'Filter by topic':'按研究方向筛选'}">
      ${groups.map(([id,zh,eng])=>`<button data-topic="${id}" aria-pressed="${id==='all'}">${en?eng:zh}</button>`).join('')}
    </div>
    <label class="topic-picker"><select id="topic-select" aria-label="${en?'Filter by topic':'按研究方向筛选'}">
      ${groups.map(([id,zh,eng])=>`<option value="${id}">${id==='all'?(en?'All topics':'全部研究方向'):en?eng:zh}</option>`).join('')}
    </select>${icon('down')}</label>
    <label class="sort">${icon('sort')}<select id="sort" aria-label="${en?'Sort by':'排序方式'}"><option value="new">${en?'Newest first':'最新优先'}</option><option value="old">${en?'Oldest first':'最早优先'}</option><option value="title">${en?'Title A–Z':'标题排序'}</option></select>${icon('down')}</label>
  </div>
  <div id="results">${papers.map(p=>preprintRow(p,en)).join('\n')}</div>
  <div class="empty" hidden><p>${en?'No matching preprints.':'没有找到匹配的预印本。'}</p><button data-reset>${en?'Clear filters':'清除筛选'}</button></div>
  <div class="expand js-only"><button id="expand" class="btn">${en?'Show all preprints':'展开全部预印本'}${icon('down')}</button></div>
  <p class="note">${disclosure[i]} <a href="${gh}/math-preprints">${en?'Source archive':'原始仓库'}</a> <span>·</span> <a href="/preprints.bib" download>${en?'All citations':'下载全部引用'} (BibTeX)</a></p>
</section>
<section id="projects" class="projects" aria-labelledby="project-title"><div class="shell">
  <div class="heading" id="reading">
    <h2 id="project-title">${en?'Open-source projects':'开源项目'}</h2>
    <a class="text-link" href="/reading/${en?'en/':''}">${en?'All project resources':'项目资料总目录'}</a>
  </div>
  ${projectInfo.map(([id,zh,t,zhd,d,zha,a,hash])=>`<article class="project" id="${id.toLowerCase()}">
    <div class="project-name"><h3><a href="/${id}/">${id}</a></h3><span>${en?t:zh}</span></div>
    <div class="project-body"><p>${en?d:zhd}</p>
      <div class="materials">${books.filter(b=>b.from===id).map(b=>`<a href="${b.url}${en?'en/':''}">${icon('book')}${b.url.includes('topology')?(en?'Lecture notes':'六卷讲义'):b.title[i]} <span>${b.items.length} ${en?b.unit[1]:b.unit[0][0]}</span></a>`).join('')}</div>
    </div>
    <div class="actions"><a class="btn" href="/${id}/${hash}">${en?a:zha}</a>
    <a class="bare" href="${gh}/${id}" aria-label="${id} GitHub">${icon('github')}</a></div>
  </article>`).join('')}
</div></section>
</main>
${dialog(en)}${footer(en)}
</body></html>`;
}
export function writePaper(p,papers){
  const en=p.lang==='en',i=+en,abstract=p.text.split('\n\n').map(t=>`<p>${maths(t)}</p>`).join('');
  const url=p.url,desc=en?p.en:p.zh;
  const zip=p.url+p.id+'-source.zip';
  const citations={title:p.title,author:name,publication_date:p.published.replaceAll('-','/'),language:en?'en':'zh',pdf_url:origin+p.pdf,abstract_html_url:origin+url};
  const extra=Object.entries(citations).map(([k,v])=>`<meta name="citation_${k}" content="${esc(v)}">`).join('\n')+`
<meta name="DC.type" content="Text"><meta name="DC.title" content="${esc(p.title)}">
<meta name="DC.creator" content="Wentao Zeng"><meta name="DC.date" content="${p.published}">
<link rel="alternate" type="application/pdf" href="${origin+p.pdf}">
<link rel="alternate" type="text/markdown" href="${origin+url}abstract.md">`;
  const structured={'@type':'ScholarlyArticle','@id':origin+url+'#preprint',url:origin+url,headline:p.title,name:p.title,
    author:{'@type':'Person','@id':person['@id'],name,url:origin+'/'},inLanguage:p.lang,dateCreated:p.date,datePublished:p.published,
    creativeWorkStatus:'Preprint',genre:'Preprint',abstract:p.text,description:desc,keywords:p.keywords||p.topic[2],isAccessibleForFree:true,
    encoding:{'@type':'MediaObject',encodingFormat:'application/pdf',contentUrl:origin+p.pdf,contentSize:p.bytes+' bytes'}};
  const related=p.related?p.related.map(id=>papers.find(o=>o.id===id)):papers.filter(o=>o.id!==p.id && o.topic[0]===p.topic[0]).slice(0,3);
  const title=p.title+' | Wentao Zeng';
  save(url,`${head({en,url,title,description:desc,structured,extra,math:true})}
<body id="top" class="detail">
${header(en,'papers',en?'/#papers':'/en/#papers')}
<main class="article-shell" id="main">
<article>
  <p class="crumbs"><a href="${en?'/en/':'/'}#papers">${en?'Preprints':'预印本'}</a> <span>/</span> <a href="${en?'/en/':'/'}?topic=${p.topic[0]}#papers">${p.topic[1+i]}</a></p>
  <h1>${esc(p.title)}</h1>
  <div class="byline"><a href="${en?'/en/':'/'}">Wentao Zeng</a><time datetime="${p.date}">${p.date}</time><span>${en?'Preprint':'预印本'}${p.kind?' · '+esc(p.kind):''}</span></div>
  <div class="actions detail-actions"><a class="btn primary" href="${p.pdf}">${icon('doc')}${en?'Read PDF':'阅读全文 PDF'}</a>
    <a class="btn" href="${zip}" download>${icon('code')}LaTeX .zip</a>${cite(p,en)}</div>
  <p class="source-line"><a href="${p.source}">${icon('github')}${en?'Browse source on GitHub':'在 GitHub 查看源码'}</a>${p.checks?`<a href="${p.checks}">${icon('code')}Computations and data</a>`:''}</p>
  <section class="prose abstract"><h2>${en?'Abstract':'摘要'}</h2>${abstract}</section>
  ${p.keywords?`<p class="keywords"><strong>${en?'Keywords':'关键词'}</strong> ${esc(p.keywords)}</p>`:''}
  <p lang="${en?'zh-CN':'en'}" class="summary">${en?esc(p.zh):`<strong>${esc(p.translated||p.title)}</strong><br>${esc(p.en)}`}</p>
  ${p.context?`<p class="paper-context"><strong>Related work</strong> ${esc(p.context)}</p>`:''}
  <div class="note">${disclosure[i]} <a href="${url}citation.bib">BibTeX</a> · <a href="${url}abstract.md">Markdown</a></div>
</article>
<section class="related"><h2>${en?'Related preprints':'相关预印本'}</h2>
${related.map(o=>`<a href="${o.url}" lang="${o.lang}">${esc(o.title)}</a>`).join('')}</section>
</main>
${dialog(en)}${footer(en)}</body></html>`);
  save(url+'abstract.md',`# ${p.title}\n\nWentao Zeng · ${p.date} · Preprint\n\n${p.text}\n\n${en?p.zh:p.en}${p.context?'\n\n'+p.context:''}\n\n[PDF](${origin+p.pdf}) · [TeX zip](${origin+zip}) · [Source](${p.source})${p.checks?' · [Computations and data]('+p.checks+')':''} · [BibTeX](${origin+url}citation.bib)\n\n${disclosure[1]}\n`);
}
