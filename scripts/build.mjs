import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import sharp from 'sharp';
import {getPapers,save,origin,read,versions,school,esc,gh} from './data.mjs';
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

if(!fs.existsSync('docs/assets/share.png')||process.env.RENDER_SHARE){
  const cover=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g"><stop stop-color="#ffffff"/><stop stop-color="#e9f2ff" offset="1"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
  <path d="M70 183h67" stroke="#245be1" stroke-width="4"/>
  <g font-family="sans-serif" font-size="25" fill="#36547e">
  <text x="70" y="243" font-size="22" letter-spacing="3" fill="#2155de">MATHEMATICAL PHYSICS</text>
  <text x="65" y="348" font-size="96" font-family="Georgia,serif" fill="#0e1d3c">Wentao Zeng</text>
  <text x="70" y="421">School of Mathematical Sciences</text>
  <text x="70" y="462">Capital Normal University</text></g></svg>`);
  save(assets+'share.png',await sharp(cover).composite([{input:await sharp('src/assets/wave.webp').resize(552).png().toBuffer(),left:626,top:126}]).png({palette:true,quality:94}).toBuffer());
}
for(const p of papers)writePaper(p,papers);
writeBooks(books);
save('/',home(papers,books,false));
save('/en/',home(papers,books,true));

const pages=['/','/en/',...papers.map(p=>p.url),...['/reading/',...books.map(x=>x.url)].flatMap(x=>[x,x+'en/']),...books.flatMap(b=>b.items.map(x=>x.url))];
const sitemap=[...pages,...papers.map(p=>p.pdf)];
save('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(url=>`  <url><loc>${origin+url}</loc></url>`).join('\n')}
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
  id,title,author:'Wentao Zeng',language:lang,type:'Preprint',originalDate:date,datePublished:published,topic:topic.slice(1),kind,context,checks,related:related?.map(k=>origin+'/papers/'+k+'/'),
  summary:{zh,en},abstract:text,keywords,url:origin+url,pdf:origin+pdf,source,sourceZip:origin+url+id+'-source.zip',citation:origin+url+'citation.bib',disclosure:disclosure[1]
})),null,2));
const about=`# Wentao Zeng

> ${school.join(' · ')}. Quantum integrable systems, four-dimensional Chern–Simons theory and quantum algebra. 量子可积系统、四维 Chern–Simons 理论与量子代数。

[中文主页](${origin}/) · [English homepage](${origin}/en/) · [GitHub](${gh})

## Preprints

${disclosure[1]} Full PDF files, TeX source and BibTeX are linked from each page. [Metadata and abstracts](${origin}/preprints.json) · [All abstracts in Markdown](${origin}/llms-full.txt)

`;
save('/llms.txt',about+papers.map(p=>`- [${p.title}](${origin+p.url}) (${p.date}) — ${p.en}`).join('\n')+'\n\n## Project resources in Chinese\n\n'+books.map(b=>`- [${b.title[0]}](${origin+b.url}) — ${b.title[1]}`).join('\n')+'\n');
save('/llms-full.txt',about+papers.map(p=>`## ${p.title}\n\n${p.date} · [Article](${origin+p.url}) · [PDF](${origin+p.pdf})\n\n${p.zh}\n\n${p.text}`).join('\n\n'));
save('/feed.xml',`<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>Wentao Zeng · Preprints</title>
  <id>${origin}/feed.xml</id><link rel="self" href="${origin}/feed.xml"/><link href="${origin}/"/>
  <author><name>Wentao Zeng</name></author><updated>${papers.map(p=>p.published).sort().at(-1)}T00:00:00Z</updated>
  ${papers.map(p=>`<entry><id>${origin+p.url}</id><title>${esc(p.title)}</title><link href="${origin+p.url}"/><link rel="enclosure" type="application/pdf" length="${p.bytes}" href="${origin+p.pdf}"/><updated>${p.published}T00:00:00Z</updated><summary>${esc(p.text)}</summary></entry>`).join('\n')}
</feed>`);
save('/404.html',`<!doctype html><html lang="zh-CN"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta charset="utf-8"><title>404 | Wentao Zeng</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/site.css"></head><body class="detail"><main class="article-shell"><h1>404</h1><p>找不到此页面。<a class="text-link" href="/">返回 Wentao Zeng 的个人主页</a></p><a class="text-link" href="/en/">English homepage</a></main></body></html>`);
fs.writeFileSync('sources.json',JSON.stringify(versions,null,2)+'\n');
console.log(pages.length+' HTML pages, '+papers.length+' PDFs, '+books.map(b=>b.items.length).join(' + ')+' readings.');
