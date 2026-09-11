import {readFileSync,readdirSync,lstatSync} from 'node:fs';
import {resolve,relative,extname} from 'node:path';
const args=process.argv.slice(2),value=key=>args[args.indexOf(key)+1];
if(!args.includes('--path')){console.error('Usage: node scan.mjs --path directory [--deny denylist.json]');process.exit(2);}
const root=resolve(value('--path')),deny=args.includes('--deny')?JSON.parse(readFileSync(value('--deny'),'utf8')):[];
const patterns=[['private_key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],['provider_key',/\b(?:sk-|sk_live_|rk_live_|re_)[A-Za-z0-9_-]{24,}\b/],['github_token',/\b(?:ghp_|github_pat_)[A-Za-z0-9_]{30,}\b/],['google_key',/\bAIza[A-Za-z0-9_-]{30,}\b/],['aws_key',/\bAKIA[A-Z0-9]{16}\b/],['jwt',/\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/],['credential_assignment',/(?:password|api[_-]?key|auth[_-]?token|smtp[_-]?password)\s*[:=]\s*["'][^\s"']{24,}["']/i],['auth_cookie',/(?:__Secure-next-auth\.session-token|__Host-session|sessionid)\s*[:=]\s*[A-Za-z0-9._%-]{20,}/]];
const issues=[];let files=0;
function walk(dir){for(const entry of readdirSync(dir,{withFileTypes:true})){
 if(['node_modules','.git','.netlify'].includes(entry.name))continue;
 const path=resolve(dir,entry.name);if(lstatSync(path).isSymbolicLink())continue;
 if(entry.isDirectory()){walk(path);continue;}
 if(['.woff2','.png','.jpg','.jpeg','.webp','.mp4','.pdf'].includes(extname(path)))continue;
 const body=readFileSync(path,'utf8');files++;
 for(const [rule,regex]of patterns)if(regex.test(body))issues.push({file:relative(root,path),rule});
 for(const term of deny)if(body.toLowerCase().includes(String(term).toLowerCase()))issues.push({file:relative(root,path),rule:'identity_leakage'});
}}
walk(root);console.log(JSON.stringify({ok:issues.length===0,files,issues},null,2));if(issues.length)process.exitCode=1;
