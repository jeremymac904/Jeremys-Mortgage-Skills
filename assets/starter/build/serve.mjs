import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {Readable} from 'node:stream';
import {createLeadHandler,createAIHandler} from '../lib/runtime/runtime.mjs';
const site=JSON.parse(readFileSync('site.config.json','utf8')),port=Number(process.env.PORT||4173),base=resolve('dist');
const origins=[`http://127.0.0.1:${port}`,`http://localhost:${port}`];
const lead=createLeadHandler(site,{allowedOrigins:origins}),ai=createAIHandler(site,{allowedOrigins:origins});
const redirects=new Map(JSON.parse(readFileSync('redirects.json','utf8')).map(r=>[r.from,r.to]));redirects.set('/',`/${site.languages[0]}/`);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'};
createServer(async(req,res)=>{try{
 const url=new URL(req.url,origins[0]);
 if(['/api/inquiry','/api/assistant'].includes(url.pathname)){
  const headers=new Headers();for(const [k,v]of Object.entries(req.headers))if(v)headers.set(k,String(v));
  const request=new Request(url,{method:req.method,headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Readable.toWeb(req),duplex:'half'})});
  const response=await (url.pathname==='/api/inquiry'?lead:ai)(request);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
 }
 if(redirects.has(url.pathname)){res.writeHead(301,{Location:redirects.get(url.pathname)});res.end();return;}
 const clean=decodeURIComponent(url.pathname);let file=resolve(base,'.'+clean);
 if(!file.startsWith(base+'/')){res.writeHead(404);res.end();return;}
 if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,'index.html');
 const ok=existsSync(file)&&statSync(file).isFile();if(!ok){const locale=clean.split('/')[1];file=resolve(base,site.languages.includes(locale)?`${locale}/404.html`:'404.html');}
 res.writeHead(ok?200:404,{'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'});res.end(readFileSync(file));
 }catch{res.writeHead(400);res.end('Request unavailable');}}).listen(port,'127.0.0.1',()=>console.log(`Local review: http://127.0.0.1:${port}/`));
