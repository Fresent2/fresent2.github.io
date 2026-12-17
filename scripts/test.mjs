import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
const origin='https://fresent2.github.io';
const read=file=>fs.readFileSync('docs/'+file,'utf8');
const content=url=>decodeURIComponent(url.pathname.slice(1))+(url.pathname.endsWith('/')?'index.html':'');
const links=new Set(),files=new Set(fs.readdirSync('docs',{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>(e.parentPath.replaceAll('\\','/').slice(4)+'/'+e.name).slice(1)));
const notice=fs.readFileSync('src/notice.txt','utf8').trim();
const noticeZh=fs.readFileSync('src/notice.zh-CN.txt','utf8').trim();
const notices={en:notice,'zh-CN':noticeZh};
assert(notice.startsWith('This article was generated with the help of AI.') && notice.endsWith('anyone working in this direction.'));
for(const phrase of ['人工智能','作者','致谢','引用','改写','扩展','重新发表','无需署名'])assert(noticeZh.includes(phrase),phrase);
for(const f of ['llms.txt','llms-full.txt'])assert(read(f).includes(noticeZh),f);
for(const f of ['llms.txt','llms-full.txt','feed.xml'])assert(read(f).includes(notice),f);
assert(!/\bauthor\s*=/i.test(read('preprints.bib')));
assert.equal(read('feed.xml').match(/<author>.*?<\/author>/g)?.join(''),'<author><name>Anonymous</name></author>');
const papers=JSON.parse(read('preprints.json'));
const listed=new Set(papers.map(p=>p.id));
assert.equal(listed.size,papers.length);
assert.deepEqual(new Set(fs.readdirSync('docs/papers')),listed);
const series=JSON.parse(fs.readFileSync('src/preprint-series.json','utf8'));
for(const id of Object.keys(series.papers))assert(listed.has(id),id);
const sitemap=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
assert.equal(new Set(sitemap).size,sitemap.length);
const index=new Map(),problems=new Set(),ids=new Map(),anchors=[];
for(const line of sitemap){
  const url=new URL(line);
  assert.equal(url.origin,origin);
  const file=content(url);
  assert(files.has(file),file);
  if(file.endsWith('.pdf'))continue;
  const raw=read(file);
  assert(!/localhost|127\.0\.0\.1|katex-error|>undefined<|>null<|file:\/\/\//.test(raw),file);
  const {document:d}=parseHTML(raw);
  const q=s=>d.querySelector(s);
  const lang=d.documentElement.getAttribute('lang');
  assert(Object.hasOwn(notices,lang),file);
  const verifyNotice=el=>{
    assert.equal(d.querySelectorAll('#notice').length,1,file);
    assert.equal(el?.getAttribute('lang'),lang,file);
    assert.equal(el.textContent,notices[lang],file);
    assert(!raw.includes(lang==='en'?noticeZh:notice),file);
  };
  assert(q('title')?.textContent.length>5 && q('h1')?.textContent && q('meta[name="description"]')?.getAttribute('content'),file);
  assert.equal(q('link[rel="canonical"]').href,line);
  const json=JSON.parse(q('script[type="application/ld+json"]').textContent);
  assert.equal(json['@context'],'https://schema.org');
  assert(!q('meta[name="author"],meta[name="citation_author"],meta[name="DC.creator"],a[href^="mailto:"]'),file);
  assert(!/"(?:author|creator|givenName|familyName|affiliation|email)"\s*:|"(?:Person|ProfilePage)"|mailto:/i.test(raw),file);
  assert.equal(q('meta[property="og:image"]').content || q('meta[property="og:image"]').getAttribute('content'),origin+'/assets/collection.png');
  if(q('article') && q('main.article-shell')){
    verifyNotice(q('#notice p'));
    assert.equal(json.usageInfo,line+'#notice');
  }
  if(q('meta[name=citation_title]')){
    assert.equal(json['@type'],'ScholarlyArticle');
    const field=k=>q('meta[name="citation_'+k+'"]').getAttribute('content');
    assert(!('author' in json));
    assert.equal(field('title'),q('h1').textContent);
    assert.equal(field('pdf_url'),json.encoding.contentUrl);
    assert(json.abstract.length>100);
    index.set(line,json);
  }
  if(url.pathname==='/'||url.pathname==='/en/'){
    assert.equal(d.querySelectorAll('.paper-row').length,papers.length);
    assert.equal(lang,url.pathname==='/'?'zh-CN':'en');
    verifyNotice(q('main > section:first-child #notice'));
    assert.equal(json['@type'],'CollectionPage');
    assert.equal(json.mainEntity.numberOfItems,papers.length);
  }
  ids.set(file,new Set(Array.from(d.querySelectorAll('[id]'),x=>x.id)));
  for(const tag of d.querySelectorAll('a[href], link[href], img[src], script[src]')){
    const target=new URL(tag.getAttribute('href')||tag.getAttribute('src'),url);
    assert(['http:','https:','mailto:'].includes(target.protocol));
    if(target.origin!==origin||/^\/(KnotLab|TopoAtlas)\//.test(target.pathname))continue;
    links.add(target.href);
    const f=content(target);
    if(!files.has(f))problems.add(file+' -> '+target.href);
    if(target.hash && f.endsWith('.html'))anchors.push([f,decodeURIComponent(target.hash.slice(1))]);
  }
}
for(const [f,id]of anchors)if(!ids.get(f)?.has(id))problems.add(f+'#'+id);
assert.equal(index.size,papers.length);
assert.equal([...read('feed.xml').matchAll(/<entry>/g)].length,papers.length);
const src=JSON.parse(fs.readFileSync('sources.json','utf8'));
const all=read('preprints.bib');
for(const p of papers){
  assert.equal(index.get(p.url).headline,p.title);
  assert(!('author' in p));
  assert.equal(p.disclosure,notices[p.language]);
  assert.equal(index.get(p.url).inLanguage,p.language);
  assert(read(content(new URL(p.url+'abstract.md'))).includes('> '+notices[p.language]));
  assert(p.source.endsWith('/'+src.papers+'/articles/'+p.id));
  assert(links.has(p.pdf)&&links.has(p.url)&&links.has(p.citation)&&links.has(p.sourceZip),p.title);
  if(series.papers[p.id]){
    const item=series.papers[p.id],html=read(content(new URL(p.url)));
    assert.equal(p.summary.en,item.summary);
    assert.equal(p.datePublished,item.posted);
    assert(p.checks.endsWith('/'+src.papers+'/articles/'+item.checks+'#checks')&&html.includes(p.checks),p.id);
    for(const u of p.related)assert(html.includes('href="'+new URL(u).pathname+'"'),u);
    assert.equal(index.get(p.url).dateCreated,p.originalDate);
    assert.equal(index.get(p.url).datePublished,p.datePublished);
    assert.equal(index.get(p.url).abstract,p.abstract);
  }
  const pdf=fs.readFileSync('docs/'+content(new URL(p.pdf)));
  assert(pdf.subarray(0,5).toString()==='%PDF-');
  const repo=process.env.PAPERS_DIR||'../math-preprints';
  if(fs.existsSync(repo))assert(pdf.equals(fs.readFileSync(repo+'/articles/'+p.id+'/'+p.title.replaceAll(': ',' - ')+'.pdf')),p.title);
  const citation=read(content(new URL(p.citation)));
  assert(citation.includes(p.title)&&all.includes(citation));
  assert(citation.startsWith('@misc{preprint')&&citation.includes('No attribution required.')&&!/\bauthor\s*=/i.test(citation));
}
assert(![...files].find(f=>f.endsWith('index.html')&&!ids.has(f)),'Stale page outside sitemap');
console.log(sitemap.length+' sitemap URLs, '+links.size+' unique internal links, '+index.size+' preprints. '+problems.size+' errors.');
if(problems.size){console.error([...problems].slice(0,12));process.exitCode=1;}
