import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createAIHandler,createLeadHandler} from './runtime.mjs';
import {createNetlifyAdapter} from './netlify.mjs';
import {rankKnowledge,normalizeBoundaryText} from './knowledge.mjs';
const fixture=()=>JSON.parse(readFileSync(new URL('../../examples/sampleteam.json',import.meta.url)));
const now=()=>Date.parse('2026-09-10T00:00:00Z');
const request=(path,body)=>new Request('http://127.0.0.1:4180'+path,{method:'POST',headers:{origin:'http://127.0.0.1:4180','content-type':'application/json'},body:JSON.stringify(body)});
const question=(q)=>request('/api/assistant',{locale:'en',intent:'team',messages:[{role:'user',content:q}]});
test('ranked bilingual extracts reach a specific ninth source and remain bounded',()=>{
 const sources=Array.from({length:9},(_,i)=>({id:String(i),title:{en:i===8?'Condominium association review':'Mortgage education',es:i===8?'Revisión de condominios':'Educación hipotecaria'},text:{en:'General guide',es:'Guía general'}}));
 for(const [q,l] of [['Condominium association','en'],['Revisión de condominios','es']]){const selected=rankKnowledge(sources,q,l);assert.equal(selected.length,8);assert.equal(selected[0].id,'8');}
});
test('only the exact non-claim handoff phrase is normalized',()=>{assert.equal(normalizeBoundaryText('Specific advice requires a licensed human review.'),'Specific advice requires a human review.');assert.equal(normalizeBoundaryText('You are licensed in Florida.'),'You are licensed in Florida.');});
test('Netlify context binding admits only the configured immutable origin and preserves handler state',async()=>{
 const site=fixture();site.deployment.siteId='synthetic-site';let factories=0;let hits=0;
 const h=createNetlifyAdapter(site,(s,options)=>{factories++;return async r=>Response.json({origin:options.allowedOrigins[0],client:options.getClientKey(r),hits:++hits});});
 const context={site:{id:'synthetic-site',name:'synthetic-team'},deploy:{id:'a'.repeat(24)},ip:'192.0.2.4'};
 for(let i=0;i<2;i++){const d=await(await h(new Request('https://example.invalid'),context)).json();assert.equal(d.origin,'https://'+'a'.repeat(24)+'--synthetic-team.netlify.app');assert.equal(d.client,'192.0.2.4');}
 assert.equal(factories,1);assert.equal(hits,2);assert.equal((await h(new Request('https://example.invalid'),{...context,site:{id:'other',name:'synthetic-team'}})).status,503);
});
test('roster lookup runs after private-data protection and before general model calls',async()=>{
 const site=fixture();let lookups=0,model=0;const h=createAIHandler(site,{now,rosterReply:()=>{lookups++;return {answer:'Choose a current profile.',people:[{id:site.professionals[1].id}],sources:[],followups:[],action:'none'};},mockTransport:async()=>{model++;throw Error('Unexpected model call');}});
 assert.equal((await h(question('My email is qa@example.invalid'))).status,422);assert.equal(lookups,0);
 const d=await(await h(question('Who should I contact?'))).json();assert.equal(d.people[0].id,site.professionals[1].id);assert.equal(lookups,1);assert.equal(model,0);
});
test('optional consent version fails before delivery; team label is not a primary officer fallback',async()=>{
 const site=fixture();site.lead.enabled=true;let payload,calls=0;
 const h=createLeadHandler(site,{now,consentVersion:'synthetic-consent-v1',mockTransport:async(u,i)=>{calls++;payload=JSON.parse(i.body);return Response.json({id:'mock-accepted'});}});
 const b={name:'Synthetic QA',email:'qa@example.invalid',message:'Test',topic:'question',locale:'en',requestId:randomUUID(),website:'',page:'/en/contact/'};
 assert.equal((await h(request('/api/inquiry',b))).status,400);assert.equal(calls,0);
 const r=await h(request('/api/inquiry',{...b,consentVersion:'synthetic-consent-v1'}));assert.equal(r.status,202);assert.ok(payload.text.startsWith('Website inquiry for '+site.brand.name+'\n'));assert.match(payload.text,/Consent version: synthetic-consent-v1/);assert.deepEqual(payload.to,[site.lead.defaultRecipient]);
});
