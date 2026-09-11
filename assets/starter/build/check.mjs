import {readFileSync,existsSync} from 'node:fs';
import {validateSite} from '../lib/config/config.mjs';
const result=validateSite(JSON.parse(readFileSync('site.config.json','utf8')),{stage:'preview'});
if(!result.ok||!existsSync('dist/en/index.html'))throw Error('Configuration or build is not ready.');
for(const file of ['robots.txt','sitemap.xml','404.html','_redirects'])if(!existsSync(`dist/${file}`))throw Error('Missing release artifact.');
console.log('Configuration and generated artifact checks passed. Browser and production checks are separate.');
