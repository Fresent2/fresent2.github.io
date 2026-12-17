import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import katex from 'katex';

export const origin='https://fresent2.github.io';
export const gh='https://github.com/Fresent2';
export const collection=['数学物理文集','Mathematical Physics'];
export const notices={
  'zh-CN':fs.readFileSync('src/notice.zh-CN.txt','utf8').trim(),
  en:fs.readFileSync('src/notice.txt','utf8').trim()
};
export const revised='2026-12-17';
export const src={
  papers:process.env.PAPERS_DIR || '../math-preprints',
  atlas:process.env.ATLAS_DIR || '../tmp/TopoAtlas',
  knot:process.env.KNOT_DIR || '../tmp/KnotLab'
};
export const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'');
export const readData=f=>JSON.parse(read(f));
export const versions=Object.fromEntries(Object.entries(src).map(([k,dir])=>[k,execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim()]));
export const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function save(url,txt){
  const file='docs'+url+(url.endsWith('/')?'index.html':'');
  assert(path.resolve(file).startsWith(path.resolve('docs')+path.sep));
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,txt);
}
export const clean=s=>s.replace(/---/g,'—').replace(/--/g,'–').replace(/``|''/g,m=>m==="''"?'”':'“').replace(/~(?=[A-Za-z0-9])/g,' ').replace(/\s+/g,' ').trim();
export function formula(tex,displayMode=false){
  return katex.renderToString(tex.trim(),{displayMode,throwOnError:true,strict:'ignore',trust:false,output:'htmlAndMathml',maxExpand:500});
}
export function maths(s){
  const chunks=s.replace(/\\\((.*?)\\\)/gs,(_,x)=>'$'+x+'$').split(/(\$[^$]+\$)/g);
  return chunks.map((v,i)=>i%2?formula(v.slice(1,-1)):esc(v)).join('');
}
export const series=readData('src/preprint-series.json');
export const topics=[
 ...series.topics,
 ['geometry','边界几何','Boundary geometry'],['reduction','量子约化','Quantum reduction'],
 ['integrals','可积系统','Integrable systems'],['nahm','Nahm 边界','Nahm boundaries'],
 ['symmetry','量子对称性','Symmetries'],['frobenius','Frobenius 代数','Frobenius algebras'],
 ['charges','局域荷','Local charges']
];
const summaries={
 'quantum-charge-lifts':'Action normalization fixes affine levels in a two-pole model and controls corrections to the Ward identities.',
 'physical-coset-charges':'Six families of physical charges are quantized in the diagonally gauged WZW model.',
 'coset-modules':'A longer treatment of branching modules, operator products, strong generators and local integrals in the physical coset.',
 'quartic-pole-compatibility':'Nested commutants test compatibility of quartic spectral charges with pole charges in a paired WZW realization.',
 'higher-charge-descent':'The analysis relates BV pushforward and gauge corrections to conditions for preserving a quartic charge.',
 'descent-calculations':'Companion calculations detail Gaussian contractions, composite currents and Ward tests for quartic charges.',
 'doubly-affine-obstructions':'Vacuum augmentation, critical-level degeneration and BRST torsion reveal obstructions to a doubly affine correspondence.',
 'affine-holonomy-gaudin':'Retaining holonomy in the gluing matrix identifies which quadratic directions lift to local charges.',
 'radial-weyl-descent':'Formal Weyl descent gives single-valued rank-one KdV charges away from the discriminant.',
 'gaussian-anomaly-indices':'Boundary chirality and elliptic BV indices determine the one-loop affine anomaly of a Gaussian realization.',
 'ward-transfer-wick-holonomy':'The study computes Ward remainders for nonflat sources and examines contact terms in Wick holonomy.',
 'relative-holonomy-centers':'Seven relative holonomy center variables and the characteristic classes of chiral descent are computed.',
 'doubled-coset-integrals':'Two quantizations of a shared-group boundary are compared in a three-site diagonal coset.',
 'heisenberg-relations':'The supplement gives explicit coefficients for the first twelve strong relations and checks their linear independence.',
 'chiral-reduction-sextic':'Chiral reduction of boundary sources leads to two families of commuting sextic integrals in a three-site coset.',
 'interacting-boundary-reduction':'The three-pole model gives a test of anomaly matching between two boundary quantizations.',
 'spectral-defect-reduction':'The paper identifies states that spectral currents cannot distinguish and studies the reduction of magnetic defects.',
 'mixed-wilson-exchange':'Mixed exchange between Wilson lines and pole frames tests a logarithmic connection across spin channels.',
 'wilson-frame-contact':'Two fusion directions for Wilson probes give distinct finite contacts and a logarithmic term for mixed tangents.',
 'sextic-gaudin-periods':'The sextic spectral field obeys a self-exchange identity. Twisted periods can change rank at resonant levels.',
 'quartic-centralizers':'Generic quartic centralizers have dimension at most one in each positive even weight.',
 'neutral-quantum-lifts':'Sextic compatibility constrains quartic counterterms and the second and third neutral corrections.',
 'fourth-quantum-corrections':'The fourth current-length correction is constructed in every even weight, with descent on selected divisors.',
 'weight-fourteen':'Fourteen finite-field minors certify a weight-fourteen quantum integral. Tangential bases describe resonant fibers.',
 'weight-sixteen':'Sixteen rank certificates establish a weight-sixteen integral in a two-factor diagonal coset.',
 'neutral-lifting-proofs':'This Chinese supplement develops the joint kernel, fourth corrections on coordinate axes and weight-sixteen certificates.',
 'nahm-monodromy':'Endpoint monodromies constrain the zero mode through the ground-state energy of a periodic Hill operator.',
 'global-nahm-geometry':'Interval transport distinguishes global solutions with identical endpoint monodromy data on an elliptic curve.',
 'boundary-translations':'Rank-one oper resolvents test the first quantum contour commutator for real-circle translations.',
 'periodic-nahm-sources':'The relative response of two boundary sources specifies conditions for canceling a divergent trace.',
 'three-current-residue':'Two tree-level calculations give the same iterated residue for the circle modes (1, 2, −3).',
 'locality-and-global-symmetries':'A Hilbert–Schmidt criterion for local generators is paired with global commuting operators in a principal hierarchy.',
 'nonlocal-spectral-charges':'Quadratic and quartic corrections restore commutativity to the stated order in a solvable Abelian model.',
 'oper-heat-fields':'Comparing fixed and heat-scale spatial resolution reveals when nonlinear three-point functions survive.',
 'finite-frobenius-ds':'Principal reduction with finite Frobenius coefficients exposes obstacles to passage to a smooth circle.',
 'critical-centers':'An exceptional nodal fiber tests whether taking critical centers commutes with base change.'
};
const translations={
 'weight-fourteen':'A weight-fourteen quantum conserved charge and resonant fibers of a two-factor diagonal coset',
 'nahm-monodromy':'Monodromy gluing and quantum zero-mode obstructions for two Nahm boundaries',
 'neutral-lifting-proofs':'Middle exactness of the neutral lifting complex and a weight-sixteen quantum integral'
};
function command(tex, key){
  const start=tex.indexOf('\\'+key+'{');
  if(start<0)return '';
  const pos=start+key.length+2;
  let count=1;
  for(let i=pos;i<tex.length;i++){
    if(tex[i-1]==='\\')continue;
    if(tex[i]==='{')count++;
    if(tex[i]==='}' && --count===0)return tex.slice(pos,i);
  }
  throw Error('Unclosed '+key);
}
function paperAbstract(id,tex,dir){
  const macros={La:'\\Lambda',C:'\\mathbb{C}',GL:'\\operatorname{GL}',tr:'\\operatorname{tr}',sll:'\\mathfrak{sl}',spp:'\\mathfrak{sp}',Id:'\\mathrm{Id}'};
  let ab=command(tex,'abstract').replaceAll('K\\"unneth','Künneth')
    .replace(/\\(La|C|GL|tr|sll|spp|Id)(?![A-Za-z])/g,(_,cmd)=>macros[cmd]);
  if(id==='periodic-nahm-sources') ab=read(dir+'/sections/physical_companion_abstract.tex');
  if(ab.includes('\\ifSelfProved')){
    assert(tex.includes('\\SelfProvedtrue'));
    ab=ab.replace(/\\ifSelfProved(.*?)\\else.*?\\fi/s,'$1');
  }
  assert(ab?.length>120,id);
  ab=ab.replace(/%[^\n]*/g,'').split(/\\par\b|\n\n/).map(clean).filter(Boolean).join('\n\n');
  const plain=ab.replace(/\$[^$]+\$/g,'').replace(/\\\(.+?\\\)/g,'');
  assert(!/\\|\$/.test(plain),id+' '+plain.match(/.{0,20}(\\|\$).{0,32}/)?.[0]);
  return ab;
}
export function getPapers(){
  const root=src.papers, list=[];
  let idx=-1;
  for(const row of read(root+'/README.md').split('\n')){
    if(row.startsWith('## '))idx++;
    if(idx>=topics.length) break;
    if(!row.startsWith('| ['))continue;
    const [,title,file,id,date,comment]=row.match(/^\| \[([^\]]+)\]\((articles\/([a-z0-9-]+)\/.+?\.pdf)\).*?\| ([\d-]+) \| (.+?) \| /u)||[];
    assert(id,row);
    const pdf=readBinary(root+'/'+decodeURIComponent(file));
    assert(pdf.subarray(0,5).toString()==='%PDF-' && pdf.length<5000000);
    const dir=root+'/articles/'+id,tex=read(dir+'/main.tex');
    assert(!/\\author\s*(?:\[|{)|\\emailAdd\s*{|\\affiliation\s*{/.test(tex),id+' must have no byline');
    assert(tex.includes('pdfauthor={}') && tex.includes(notices.en),id+' must have an unsigned cover and the full notice');
    assert.equal(path.basename(decodeURIComponent(file)),title.replaceAll(': ',' - ')+'.pdf');
    const lang=/\p{Script=Han}/u.test(title)?'zh-CN':'en';
    const text=paperAbstract(id,tex,dir);
    const summary=comment.replaceAll('$','').replaceAll('\\alpha','α').replaceAll('^2','²');
    const entry=series.papers[id];
    const p={id,title,date,lang,published:entry?.posted||date,related:entry?.related,context:entry?.context,kind:entry?.kind,
      checks:entry?gh+'/math-preprints/tree/'+versions.papers+'/articles/'+entry.checks+'#checks':undefined,
      translated:translations[id],topic:topics[idx],zh:summary,en:entry?.summary||summaries[id]||text.split('. ')[0]+'.',text,
      keywords:clean(command(tex,'keywords')).replaceAll('$','').replaceAll('\\textquotesingle ','’'),
      url:'/papers/'+id+'/',source:gh+'/math-preprints/tree/'+versions.papers+'/articles/'+id};
    p.pdf=p.url+id+'.pdf';
    p.bib=`@misc{preprint${date.slice(0,4)}${id.replaceAll('-','')},
  title = {{${title}}},
  year = {${date.slice(0,4)}},
  month = {${date.slice(5,7)}},
  note = {Unsigned preprint. AI-assisted. No attribution required.},
  url = {${origin+p.url}}
}`;
    p.bytes=pdf.length;
    save(p.pdf,pdf);
    save(p.url+'citation.bib',p.bib+'\n');
    list.push(p);
  }
  const directories=fs.readdirSync(root+'/articles',{withFileTypes:true}).filter(f=>f.isDirectory()).map(f=>f.name);
  assert.deepEqual(list.map(p=>p.id).sort(),directories.sort());
  const ids=new Set(list.map(p=>p.id));
  for(const [id,item] of Object.entries(series.papers)){
    assert(ids.has(id)&&ids.has(item.checks)&&item.related.every(k=>ids.has(k)&&k!==id),id);
    assert(fs.existsSync(root+'/articles/'+item.checks+'/README.md'),item.checks);
  }
  return list.sort((a,b)=>b.date.localeCompare(a.date));
}
function readBinary(file){return fs.readFileSync(file);}

