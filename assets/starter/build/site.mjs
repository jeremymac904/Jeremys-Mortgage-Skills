import {previewBinding} from '../lib/runtime/netlify-build.mjs';
import {escapeHtml as escape,encodeJsonForHtml as json} from './html.mjs';
import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'vite';
import {validateSite,publicConfig,configDigest} from '../lib/config/config.mjs';
const site=JSON.parse(readFileSync('site.config.json','utf8'));
const stage=process.env.RELEASE_STAGE||'preview';
const release=process.env.RELEASE_RECORD?JSON.parse(readFileSync(process.env.RELEASE_RECORD,'utf8')):undefined;
const result=validateSite(site,{stage,release});
if(!result.ok){console.error(JSON.stringify(result,null,2));process.exit(1);}
mkdirSync('netlify/functions/.generated',{recursive:true});
writeFileSync('netlify/functions/.generated/preview-context.json',JSON.stringify(previewBinding(site,process.env)));
const publicSite=publicConfig(site);
writeFileSync('src/site.public.json',JSON.stringify(publicSite,null,2));
await build();
await build({build:{ssr:'src/render.jsx',outDir:'.render',emptyOutDir:true,rollupOptions:{output:{entryFileNames:'render.mjs'}}}});
const {render}=await import(pathToFileURL(resolve('.render/render.mjs')).href);
const template=readFileSync('dist/index.html','utf8');
const origin=new URL(site.domain.includes('://')?site.domain:`https://${site.domain}`).origin;
const noindex=site.synthetic||stage!=='production';
const routes=['','contact','privacy','programs',...(site.mode==='team'?['realtors','join']:[]),...site.content.programs.map(p=>`programs/${p.id}`),...site.professionals.map(p=>`people/${p.id}`)];
const urls=[];
for(const locale of site.languages) for(const route of routes){
 const path=`/${locale}/${route}${route?'/':''}`,url=origin+path;urls.push(url);
 const person=site.professionals.find(p=>route===`people/${p.id}`);
 const program=site.content.programs.find(p=>route===`programs/${p.id}`);
 const label=person?.name||program?.title[locale]||({contact:locale==='es'?'Contacto':'Contact',privacy:locale==='es'?'Privacidad':'Privacy',realtors:locale==='es'?'Colaboraciones inmobiliarias':'Realtor partnerships',join:locale==='es'?'Unirse al equipo':'Join the team',programs:locale==='es'?'Opciones':'Options'})[route]||site.brand.hero[locale];
 const title=`${label} | ${site.brand.name}`;
 const description=program?.description[locale]||(person?.bio[locale])||site.brand.hero[locale];
 const graph=[{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:site.brand.name,inLanguage:site.languages},{'@type':'Organization','@id':origin+'/#organization',name:site.company.name,url:origin+'/'},{'@type':'WebPage','@id':url,url,name:title,inLanguage:locale,isPartOf:{'@id':origin+'/#website'}},...(person?[{'@type':'Person','@id':url+'#person',name:person.name,jobTitle:person.title,worksFor:{'@id':origin+'/#organization'}}]:[]),...(route?[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:site.brand.name,item:origin+`/${locale}/`},{'@type':'ListItem',position:2,name:label,item:url}]}]:[])];
 // Organization is conservative. Add FinancialService only when this site's verified business identity warrants it; never MortgageBroker.
 const head=`<link rel="canonical" href="${escape(url)}"/><meta name="description" content="${escape(description)}"/><meta property="og:type" content="website"/><meta property="og:title" content="${escape(title)}"/><meta property="og:description" content="${escape(description)}"/><meta property="og:url" content="${escape(url)}"/><meta property="og:image" content="${escape(origin)}/social-card.png"/><meta name="twitter:card" content="summary_large_image"/>${site.languages.map(l=>`<link rel="alternate" hreflang="${l}" href="${escape(origin+'/'+l+'/'+route+(route?'/':''))}"/>`).join('')}<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':graph})}</script>`;
 const html=template.replace('<html lang="en">',`<html lang="${locale}">`).replace(/<title>.*?<\/title>/,`<title>${escape(title)}</title>`).replace('noindex,nofollow',noindex?'noindex,nofollow':'index,follow').replace('<!--HEAD-->',head).replace('<!--APP-->',render(path));
 const folder=resolve('dist',path.slice(1));mkdirSync(folder,{recursive:true});writeFileSync(resolve(folder,'index.html'),html);
}
for(const locale of site.languages){
 const html=template.replace('<html lang="en">',`<html lang="${locale}">`).replace('<div id="root">',`<div id="root" data-route="/${locale}/page-not-found/">`).replace('<!--HEAD-->','').replace('<!--APP-->',render(`/${locale}/page-not-found/`)).replace('Website preview',locale==='es'?'Página no encontrada':'Page not found');
 writeFileSync(`dist/${locale}/404.html`,html);if(locale===site.languages[0])writeFileSync('dist/404.html',html);
}
const redirects=JSON.parse(readFileSync('redirects.json','utf8'));
const normalized=new Map();
for(const item of redirects){if(!/^\/[a-zA-Z0-9/_-]*$/.test(item.from)||!/^\/[a-zA-Z0-9/_-]*$/.test(item.to)||!urls.includes(origin+item.to)||normalized.has(item.from)||item.from===item.to)throw Error('Invalid, duplicate or missing redirect destination.');normalized.set(item.from,item.to);}
writeFileSync('dist/_redirects',`/ /${site.languages[0]}/ 301!\n`+[...normalized].map(([a,b])=>`${a} ${b} 301!`).join('\n')+'\n'+site.languages.map(l=>`/${l}/* /${l}/404.html 404`).join('\n')+'\n/* /404.html 404\n');
writeFileSync('dist/robots.txt',noindex?'User-agent: *\nDisallow: /\n':`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`<url><loc>${escape(url)}</loc></url>`).join('')}</urlset>`);
writeFileSync('dist/index.html',`<!doctype html><html lang="${site.languages[0]}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/${site.languages[0]}/"><title>${escape(site.brand.name)}</title></head><body><a href="/${site.languages[0]}/">${escape(site.brand.name)}</a></body></html>`);
writeFileSync('build-receipt.json',JSON.stringify({stage,synthetic:site.synthetic,configDigest:configDigest(site),routeCount:urls.length,domain:site.domain},null,2));
rmSync('.render',{recursive:true,force:true});
console.log(`Prerendered ${urls.length} routes; indexing ${noindex?'disabled':'enabled'}. No publication performed.`);
