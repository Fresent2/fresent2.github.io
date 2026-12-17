import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import sharp from 'sharp';
import {getPapers,save,origin,read,versions,notices,revised,esc,gh} from './data.mjs';
import {mark,disclosure} from './layout.mjs';
import {booksData,writeBooks} from './books.mjs';
import {writePaper,home} from './home.mjs';

const papers=getPapers(),books=booksData();
execFileSync(process.env.PYTHON || (process.platform==='win32'?'python':'python3'), ['-X','utf8','scripts/sources.py'], {stdio:'inherit'});
const assets='/assets/';
const copy=(f,d)=>save(assets+d,fs.readFileSync(f));
save('/.nojekyll','');
save(assets+'mark.svg',mark());
copy('src/site.js','site.js');
save(assets+'site.css',['site','reading','mobile'].map(n=>read('src/'+n+'.css')).join('\n'));
for(const f of fs.readdirSync('src/assets'))copy('src/assets/'+f,f);
for(const [face,axis] of [['newsreader','standard'],['inter','wght']]){
  const from='node_modules/@fontsource-variable/'+face;
  copy(`${from}/files/${face}-latin-${axis}-normal.woff2`,face+'.woff2');
  copy(from+'/LICENSE',face+'-license.txt');
}
copy('node_modules/@primer/octicons/LICENSE','octicons-license.txt');
copy('node_modules/katex/LICENSE','katex/LICENSE.txt');
copy('node_modules/katex/dist/katex.min.css','katex/katex.min.css');
for(const f of fs.readdirSync('node_modules/katex/dist/fonts'))copy('node_modules/katex/dist/fonts/'+f,'katex/fonts/'+f);

{
  const cover=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g"><stop stop-color="#fff"/><stop stop-color="#e5efff" offset="1"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <path d="M73 141h58" stroke="#245be1" stroke-width="4"/>
    <g font-family="Arial,sans-serif" fill="#2155de">
      <text x="151" y="148" font-size="21" letter-spacing="3">ANONYMOUS COLLECTION</text>
      <g font-family="Georgia,serif" font-size="83" fill="#0e1d3c">
        <text x="68" y="267">Mathematical</text><text x="68" y="359">Physics</text>
      </g>
      <text x="73" y="449" font-size="28" fill="#374c6a">AI-assisted preprints and lectures</text>
      <text x="73" y="494" font-size="28">No attribution required</text>
    </g></svg>`);
  const card=await sharp(cover).composite([{input:await sharp('src/assets/wave.webp').resize(569).png().toBuffer(),left:607,top:122}]).png({palette:true,quality:96}).toBuffer();
  save(assets+'collection.png',card);
  // Also replace the image served to previously shared links.
  save(assets+'share.png',card);
}
for(const p of papers)writePaper(p,papers);
writeBooks(books);
save('/',home(papers,books,false));
save('/en/',home(papers,books,true));

const pages=['/','/en/',...papers.map(p=>p.url),...['/reading/',...books.map(x=>x.url)].flatMap(x=>[x,x+'en/']),...books.flatMap(b=>b.items.map(x=>x.url))];
const sitemap=[...pages,...papers.map(p=>p.pdf)];
const updated=[revised,...papers.map(p=>p.published)].sort().at(-1);
save('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(url=>`  <url><loc>${origin+url}</loc><lastmod>${updated}</lastmod></url>`).join('\n')}
</urlset>
`);
save('/robots.txt',`User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: PerplexityBot
Allow: /

User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`);
const key=fs.readdirSync('docs').find(x=>/^[0-9a-f]{32}\.txt$/.test(x))?.slice(0,32)||randomBytes(16).toString('hex');
save('/'+key+'.txt',key);
save('/preprints.bib',papers.map(p=>p.bib).join('\n\n')+'\n');
save('/preprints.json',JSON.stringify(papers.map(({id,title,lang,date,topic,zh,en,text,keywords,url,pdf,source,published,checks,related,kind,context})=>({
  id,title,language:lang,type:'Preprint',originalDate:date,datePublished:published,dateModified:published>revised?published:revised,topic:topic.slice(1),kind,context,checks,related:related?.map(k=>origin+'/papers/'+k+'/'),
  summary:{zh,en},abstract:text,keywords,url:origin+url,pdf:origin+pdf,source,sourceZip:origin+url+id+'-source.zip',citation:origin+url+'citation.bib',disclosure:notices[lang]
})),null,2));
const about=`# Mathematical Physics · Anonymous Collection

> ${notices.en}

> ${notices['zh-CN']}

The articles are unsigned. No personal credit is requested. Topics include quantum integrable systems, four-dimensional Chern–Simons theory and quantum algebra.

数学物理匿名文集。文章由 AI 辅助生成，可自由使用，无需署名。主题包括量子可积系统、四维 Chern–Simons 理论与量子代数。

[中文文集](${origin}/) · [English collection](${origin}/en/) · [Source archive](${gh}/math-preprints)

## Preprints

${disclosure[1]} Each page links to the PDF, TeX source and an unsigned bibliographic record. [Metadata and abstracts](${origin}/preprints.json) · [All abstracts in Markdown](${origin}/llms-full.txt)

`;
save('/llms.txt',about+papers.map(p=>`- [${p.title}](${origin+p.url}) (${p.date}) — ${p.en}`).join('\n')+'\n\n## Project resources in Chinese\n\n'+books.map(b=>`- [${b.title[0]}](${origin+b.url}) — ${b.title[1]}`).join('\n')+'\n');
save('/llms-full.txt',about+papers.map(p=>`## ${p.title}\n\n${p.date} · [Article](${origin+p.url}) · [PDF](${origin+p.pdf})\n\n${p.zh}\n\n${p.text}`).join('\n\n'));
save('/feed.xml',`<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>Mathematical Physics · Unsigned Preprints</title>
  <subtitle>${esc(notices.en)}</subtitle>
  <id>${origin}/feed.xml</id><link rel="self" href="${origin}/feed.xml"/><link href="${origin}/"/>
  <author><name>Anonymous</name></author><updated>${updated}T00:00:00Z</updated>
  ${papers.map(p=>`<entry><id>${origin+p.url}</id><title>${esc(p.title)}</title><link href="${origin+p.url}"/><link rel="enclosure" type="application/pdf" length="${p.bytes}" href="${origin+p.pdf}"/><published>${p.published}T00:00:00Z</published><updated>${p.published>revised?p.published:revised}T00:00:00Z</updated><summary>${esc(p.text)}</summary></entry>`).join('\n')}
</feed>`);
save('/404.html',`<!doctype html><html lang="zh-CN"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta charset="utf-8"><title>404 | 数学物理文集</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/site.css"></head><body class="detail"><main class="article-shell"><h1>404</h1><p>找不到此页面。<a class="text-link" href="/">返回数学物理文集</a></p><a class="text-link" href="/en/">English collection</a></main></body></html>`);
fs.writeFileSync('sources.json',JSON.stringify(versions,null,2)+'\n');
console.log(pages.length+' HTML pages, '+papers.length+' PDFs, '+books.map(b=>b.items.length).join(' + ')+' readings.');
