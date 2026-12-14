import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('docs');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.pdf':'application/pdf','.png':'image/png','.json':'application/json','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const dest=path.resolve(root,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':''));
    if(!dest.startsWith(root+path.sep)||!fs.statSync(dest).isFile())throw Error();
    res.setHeader('Content-Type',types[path.extname(dest)]||'application/octet-stream');
    res.setHeader('Cache-Control','no-store');
    fs.createReadStream(dest).pipe(res);
  }catch{res.writeHead(404);res.end('404');}
}).listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('Serving docs on loopback'));
