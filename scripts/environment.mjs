// Presence checks only. Never print, hash, or copy a secret value.
import {readFileSync} from 'node:fs';
const site=JSON.parse(readFileSync(process.argv[2]||'site.config.json','utf8'));
const required=[...(site.ai.enabled?['DEEPSEEK_API_KEY']:[]),...(site.lead.enabled?['RESEND_API_KEY','LEADS_FROM_EMAIL']:[])];
const checks=required.map(name=>({name,present:typeof process.env[name]==='string'&&process.env[name].trim().length>0}));
console.log(JSON.stringify({synthetic:site.synthetic,externalSendingPermitted:!site.synthetic,checks},null,2));
if(!site.synthetic&&checks.some(c=>!c.present))process.exitCode=1;
