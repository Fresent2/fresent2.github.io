import {src,collection,read,readData,esc,formula,maths,origin,save} from './data.mjs';
import {head,header,footer,reuse,search,icon} from './layout.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';

function references(ids,all){
  const entries=[...new Set(ids)].map(id=>all.find(s=>s.id===id)).filter(Boolean);
  if(!entries.length)return '';
  return `<h2>参考资料</h2><ol class="refs">${entries.map(s=>{
    const label=esc(s.title);
    return `<li>${esc(s.authors?.join(', ')||'')} · ${/^https?:\/\//.test(s.url)?`<a href="${esc(s.url)}">${label}</a>`:label} ${esc(s.year||'')}</li>`;
  }).join('')}</ol>`;
}
const block=f=>f?formula(f,true):'';
function lesson(x,sources){
  const example=x.workedExample;
  const ref=[...(x.references||[]),...x.sections.flatMap(s=>s.references||[]),...example.steps.flatMap(s=>s.references||[])];
  return `<p>${maths(x.body)}</p>
    ${x.sections.map(s=>`<h2>${maths(s.title)}</h2>${s.proofStatus==='outline'?'<p class="small">证明提纲</p>':''}<p>${maths(s.body)}</p>${block(s.formula)}`).join('')}
    <h2>${maths(example.title)}</h2><p>${maths(example.input)}</p>
    ${example.steps.map(s=>`<h3>${maths(s.title)}</h3><p>${maths(s.text)}</p>${block(s.formula)}`).join('')}
    <p>${maths(example.conclusion)}</p>
    <h2>常见误区</h2><p>${maths(x.pitfall)}</p>
    <h2>课后练习</h2>${x.exercises.map(e=>`<section class="exercise"><p>${maths(e.question)}</p><details><summary>提示</summary><p>${maths(e.hint)}</p></details><details><summary>参考答案</summary><p>${maths(e.answer)}</p></details></section>`).join('')}
    <h2>论证范围</h2><p>${maths(x.basis)}</p>${references(ref.map(s=>s.sourceId),sources)}`;
}
export function booksData(){
  const base=src.atlas+'/dist',kb=src.knot+'/data/knowledge';
  const atlas=readData(base+'/data/knowledge-catalog.json');
  const book=read(base+'/reading.html');
  const entries=new Map([...book.matchAll(/<article class="prose book-article" id="article-([^"]+)">([\s\S]*?)<\/article>/g)].map(m=>[m[1],m[2]]));
  assert.equal(entries.size,atlas.length);
  const lessons=readData(kb+'/curriculum.json'),history=readData(kb+'/history-story-index.json');
  const stories=readData(kb+'/history-story-sources.json'),sources=readData(kb+'/sources.json');
  const volumes={foundations:'数学基础',homology:'同调',cohomology:'上同调',homotopy:'同伦',characteristic:'示性类',duality:'对偶'};
  const books=[
    {title:['代数拓扑知识图志','Atlas of Algebraic Topology'],unit:['篇讲义','lectures'],url:'/reading/topology/',from:'TopoAtlas',
     desc:['从链复形到对偶定理，六卷讲义串联定义、证明与算例。','Six volumes on definitions, proofs and examples, from chain complexes to duality.'],
     items:atlas.map(x=>{
       const article=entries.get(x.id);
       const content=article.replace(/^<header>.*?<\/header>/s,'').replaceAll('href="#article-','href="/reading/topology/').replace(/href="\/reading\/topology\/([A-Z0-9-]+)"/g,(_,id)=>`href="/reading/topology/${id}/"`).replaceAll('src="figures/','src="/assets/figures/');
       assert(!/<(script|iframe|form)\b|on\w+=["']javascript:|javascript:/i.test(content));
       return {id:x.id,title:x.title,en:x.titleEn,description:x.summary,group:volumes[x.module],original:'/TopoAtlas/reading.html#article-'+x.id,
          body:`<p class="small">${esc(x.titleEn)} · ${esc(article.match(/class="proof-scope">([^<]*)<\/p>/)?.[1]||x.id)}</p>${content}`};
     })},
    {title:['一根绳的历史','A History of Knots'],unit:['篇文章','essays'],url:'/reading/history/',from:'KnotLab',
     desc:['从史前的纤维碎片说起，追溯纽结如何成为数学问题。','From traces of prehistoric cordage to the mathematical questions behind knots.'],
     items:history.chapters.map(x=>{
        const paras=read(kb+'/history-stories/'+x.id+'.md').trim().split(/\n\s*\n/);
        const text=paras.map(p=>p.startsWith('## ')?`<h2>${esc(p.slice(3))}</h2>`:`<p>${esc(p)}</p>`).join('\n');
        const group=history.eras.find(y=>y.id===x.era).title;
        return {id:x.id,title:x.title,group,description:paras.find(t=>!t.startsWith('#')).slice(0,120),en:x.year,
          original:'/KnotLab/#history/'+x.id,body:text+references(x.citations,[...stories,...sources])};
     })},
    {title:['纽结理论课程','Knot Theory Course'],unit:['节课程','lessons'],url:'/reading/course/',from:'KnotLab',
     desc:['读结图、计算多项式，再走进纽结群和三维流形。','Read diagrams, compute polynomials and explore knot groups and 3-manifolds.'],
     items:lessons.flatMap(c=>c.lessons.map(x=>({id:x.id,title:x.title,group:c.title,description:x.body,
         original:'/KnotLab/#course/'+x.id,body:lesson(x,sources)})))}
  ];
  for(const b of books)for(const e of b.items){
    e.url=b.url+e.id+'/';
    assert(e.group && e.body.length>300,e.title);
  }
  const figures=new Set([...book.matchAll(/<img src="(figures\/[^"]+\.svg)"/g)].map(m=>m[1]));
  for(const file of figures)save('/assets/'+file,fs.readFileSync(base+'/'+file));
  return books;
}

function article(b,e,i){
  const title=e.title+' | '+b.title[0]+' · '+collection[0],description=e.description;
  const nav=(entry,label)=>entry?`<a href="${entry.url}"><span>${label}</span>${esc(entry.title)}</a>`:'<span></span>';
  const structured={'@type':b.from==='TopoAtlas'||b.url.endsWith('course/')?'LearningResource':'Article',
    name:e.title,headline:e.title,url:origin+e.url,inLanguage:'zh-CN',description,
    isPartOf:{'@type':'CreativeWorkSeries',name:b.title[0],url:origin+b.url},
    isBasedOn:origin+e.original,isAccessibleForFree:true,usageInfo:origin+e.url+'#notice'};
  return `${head({url:e.url,title,description,math:b.url!='/reading/history/',structured})}
<body id="top" class="detail reading-detail">${header(false,'projects',b.url+'en/')}
<main id="main" class="article-shell">
  <article lang="zh-CN">
    <p class="crumbs"><a href="/#projects">开源项目</a><span>/</span><a href="/#${b.from.toLowerCase()}">${b.from}</a><span>/</span><a href="${b.url}">${b.title[0]}</a></p>
    <h1>${esc(e.title)}</h1>
    <div class="byline"><span>${esc(e.group)}</span>${b.url.includes('history')?`<span>${esc(e.en)}</span>`:''}<a href="${e.original}">${b.from} 原版</a></div>
    <div class="prose">${e.body}</div>
    <p class="note"><a href="${e.original}">${b.from==='KnotLab'?'在 KnotLab 中查看配图与互动内容':'在 TopoAtlas 中阅读全卷'}</a></p>
    ${reuse(false)}
  </article>
  <nav class="chapters" aria-label="翻页">${nav(b.items[i-1],'上一篇')}${nav(b.items[i+1],'下一篇')}</nav>
</main>${footer()}</body></html>`;
}
function directory(books,en,selected){
  const lang=+en,roots=selected?[selected]:books;
  const prefix=selected?.url||'/reading/',url=prefix+(en?'en/':'');
  const label=en?'Project resources':'项目资料总目录';
  const t=selected?selected.title[lang]:label;
  const desc=selected?selected.desc[lang]:en?'Chinese lectures on algebraic topology, a history of knots and a knot theory course.':'代数拓扑六卷讲义、《一根绳的历史》系列文章与纽结理论课程。';
  const entries=roots.flatMap(b=>b.items);
  const structured={'@type':'CollectionPage',name:t,url:origin+url,description:desc,mainEntity:{'@type':'ItemList',numberOfItems:entries.length,
    itemListElement:entries.map((x,i)=>({'@type':'ListItem',name:x.title,position:i+1,url:origin+x.url}))}};
  const links=[{url:'/reading/',title:['全部','All']},...books];
  return `${head({url,en,title:t+' | '+collection[lang],description:desc,alternate:[prefix,prefix+'en/'],structured})}
<body id="top" class="detail directory">${header(en,'projects',prefix+(en?'':'en/'))}
<main id="main" class="shell">
  <p class="crumbs"><a href="${en?'/en/':'/'}#projects">${en?'Projects':'开源项目'}</a><span>/</span>${selected?`<a href="${en?'/en/':'/'}#${selected.from.toLowerCase()}">${selected.from}</a>`:label}</p>
  <div class="heading"><h1>${esc(t)} <span id="counter" class="count" aria-live="polite">${entries.length}</span></h1>${search(en,en?'Search this collection':'在目录中搜索')}</div>
  <p>${desc}${en?' Full texts are in Chinese.':''}</p>
  <div class="tabs" aria-label="${label}">${links.map(x=>`<a href="${x.url}${en?'en/':''}"${prefix===x.url?' aria-current="page"':''}>${esc(x.title[lang])}</a>`).join('')}</div>
  <div class="empty" hidden><p>${en?'No results.':'没有匹配的文章。'}</p><button data-reset>${en?'Clear search':'清除搜索'}</button></div>
  ${roots.map(b=>[...new Set(b.items.map(x=>x.group))].map(g=>`<section class="book-section" lang="zh-CN">
    <h2>${esc(g)}<small>${b.from}</small></h2>
    <ul>${b.items.filter(x=>x.group===g).map(x=>`<li data-index="${esc([x.title,x.en,x.description,x.group,x.id].join(' '))}"><a href="${x.url}">${esc(x.title)}${x.en?`<span>${esc(x.en)}</span>`:''}</a></li>`).join('')}</ul>
  </section>`).join('')).join('')}
</main>${footer(en)}</body></html>`;
}
export function writeBooks(books){
  for(const b of books)b.items.forEach((e,i)=>save(e.url,article(b,e,i)));
  for(const en of [false,true])for(const b of [null,...books])
    save((b?.url||'/reading/')+(en?'en/':''),directory(books,en,b));
}
