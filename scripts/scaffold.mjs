import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateSite,publicConfig} from './config/config.mjs';
const args=process.argv.slice(2),get=key=>args[args.indexOf(key)+1];
if(!args.includes('--config')||!args.includes('--out')){console.error('Usage: node scripts/scaffold.mjs --config site.json --out new-directory');process.exit(2);}
const source=resolve(get('--config')),out=resolve(get('--out')),skill=resolve(dirname(fileURLToPath(import.meta.url)),'..');
if(existsSync(out))throw Error('Output exists. Choose a new directory; existing work is never overwritten.');
const site=JSON.parse(readFileSync(source,'utf8'));const validation=validateSite(site,{stage:'build'});
if(!validation.ok){console.error(JSON.stringify(validation,null,2));process.exit(1);}
cpSync(resolve(skill,'assets/starter'),out,{recursive:true});
mkdirSync(resolve(out,'lib/config'),{recursive:true});mkdirSync(resolve(out,'lib/runtime'),{recursive:true});mkdirSync(resolve(out,'browser'),{recursive:true});
for(const file of ['config.mjs','config.schema.json','validate.mjs','editorial.mjs'])cpSync(resolve(skill,'scripts/config',file),resolve(out,'lib/config',file));
cpSync(resolve(skill,'scripts/config/editorial.mjs'),resolve(out,'browser/editorial.mjs'));
for(const file of ['runtime.mjs','knowledge.mjs','netlify.mjs','netlify-build.mjs'])cpSync(resolve(skill,'scripts/runtime',file),resolve(out,'lib/runtime',file));
cpSync(resolve(skill,'scripts/runtime/analytics.mjs'),resolve(out,'browser/analytics.mjs'));
writeFileSync(resolve(out,'site.config.json'),JSON.stringify(site,null,2));
writeFileSync(resolve(out,'src/site.public.json'),JSON.stringify(publicConfig(site),null,2));
console.log('Created configuration-isolated React/Vite site. Run npm ci (or npm install if no lockfile), npm run build, npm test, npm run preview. No deployment or provider call performed.');
