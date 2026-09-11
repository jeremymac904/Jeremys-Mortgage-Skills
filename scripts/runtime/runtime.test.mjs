import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLeadHandler,createAIHandler} from './runtime.mjs';
import {createMeasurement,acceptedInquiry} from './analytics.mjs';
const fixture=JSON.parse(readFileSync(new URL('../../examples/sampleloanofficer.json',import.meta.url)));
const now=()=>Date.parse('2026-09-09T12:00:00Z');
const config=()=>structuredClone(fixture);
const lead={name:'Test Visitor',email:'visitor@example.invalid',message:'A general question',topic:'va',locale:'en',requestId:'b0b89e5a-334a-4ca8-8c79-e01229cc9dd4',website:'',page:'/en/contact'};
const request=(body,path='/api/leads',origin='http://localhost:8888')=>new Request(`${origin}${path}`,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
const ack=()=>Response.json({id:'mock-provider-id'});
const aiConfig=()=>{const c=config();c.ai.enabled=true;c.ai.model='test-model';c.ai.knowledge=[{id:'process',title:{en:'Process',es:'Proceso'},text:{en:'An introductory conversation explores your general goals.',es:'Una conversación inicial explora tus metas generales.'},url:'https://harbor.example.invalid/en/mortgage-process',verifiedAt:'2026-09-01T00:00:00Z',expiresAt:'2026-10-01T00:00:00Z'}];return c;};
const question=(content='Where should I start?',locale='en')=>({locale,intent:'consumer',messages:[{role:'user',content}]});
const answer=(patch={})=>Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({answer:'Start with a conversation about your general goals.',sourceIds:['process'],followups:['What would you like to explore?'],action:'none',...patch})}]}]});
test('synthetic config cannot use real transport even if server keys and request override exist',async()=>{
 let calls=0;const options={env:{RESEND_API_KEY:'real-would-never-read',LEADS_FROM_EMAIL:'sender@example.invalid',DEEPSEEK_API_KEY:'real-would-never-read'},fetcher:async()=>{calls++;return ack();},now};
 assert.equal((await createLeadHandler(config(),options)(request(lead))).status,503);
 assert.equal((await createAIHandler(aiConfig(),options)(request(question(),'/api/chat'))).status,503);
 assert.equal(calls,0);
});
test('lead routing, exact acceptance, idempotency and no key exposure',async()=>{
 const c=config();c.lead.rules=[{topic:'va',recipient:'va@example.invalid'}];c.lead.allowedRecipients.push('va@example.invalid');let calls=0,captured;
 const handler=createLeadHandler(c,{mockTransport:async(url,init)=>{calls++;captured={url,init};return ack();},now});
 const [one,two]=await Promise.all([handler(request(lead)),handler(request(lead))]);
 assert.equal(one.status,202);assert.equal(two.status,202);assert.deepEqual(await one.json(),{accepted:true,reference:lead.requestId});assert.equal(calls,1);
 const sent=JSON.parse(captured.init.body);assert.deepEqual(sent.to,['va@example.invalid']);assert.equal(sent.reply_to,lead.email);assert.equal(captured.init.headers.Authorization,'Bearer local-mock');assert.match(captured.init.headers['Idempotency-Key'],/^inquiry\/.+\/[a-f0-9]{64}$/);
 assert.equal((await handler(request({...lead,message:'Changed'}))).status,409);
 assert.equal(acceptedInquiry({status:202,body:{accepted:true,reference:lead.requestId}},lead.requestId),true);
 assert.equal(acceptedInquiry({status:200,body:{accepted:true,reference:lead.requestId}},lead.requestId),false);
});
test('lead rejects unsafe input and routes before any transport',async()=>{
 let calls=0;const handler=createLeadHandler(config(),{mockTransport:async()=>{calls++;return ack();},now});
 for(const body of [{...lead,to:'other@example.invalid'},{...lead,professionalId:'missing'},{...lead,website:'bot'},{...lead,message:'SSN 123-45-6789'},{...lead,message:'account number １２３４５６７８９'},{...lead,locale:'fr'},{...lead,email:'x\r\nBcc: other@example.invalid'}]) assert.ok((await handler(request(body))).status>=400);
 const cross=request(lead);cross.headers.set('origin','https://evil.example');assert.equal((await handler(cross)).status,403);
 assert.equal((await handler(new Request('http://localhost:8888/api/leads',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(lead)}))).status,403);
 assert.equal((await handler(request(lead,'/api/leads','https://harbor.example.invalid'))).status,503);assert.equal(calls,0);
});
test('lead provider failures never acknowledge and timeout is bounded even if mock ignores abort',async()=>{
 for(const transport of [async()=>Response.json({}),async()=>Response.json({error:'private'},{status:500}),async()=>{throw Error('private');},()=>new Promise(()=>{})]){
 const handler=createLeadHandler(config(),{mockTransport:transport,timeoutMs:10,now});const result=await handler(request(lead));assert.equal(result.status,502);assert.deepEqual(await result.json(),{error:'delivery_unconfirmed'});
 }
});
test('AI deterministic EN/ES safeguards make no provider calls',async()=>{
 let calls=0;const handler=createAIHandler(aiConfig(),{mockTransport:async()=>{calls++;return answer();},now});
 const eligible=await (await handler(request(question('Will I qualify for VA with my income and credit?'),'/api/chat'))).json();assert.equal(eligible.action,'contact');assert.match(eligible.answer,/Avery Harbor/);
 const es=await (await handler(request(question('¿Cuál es mi tasa y soy elegible?','es'),'/api/chat'))).json();assert.match(es.answer,/Avery Harbor/);assert.equal(es.action,'contact');
 assert.equal((await handler(request(question('My SSN is １２３４５６７８９'),'/api/chat'))).status,422);
 assert.equal((await handler(request(question('Email me at visitor@example.invalid'),'/api/chat'))).status,422);
 assert.equal(calls,0);
});
test('AI provider contract, history envelope and server-approved links',async()=>{
 let payload;const c=aiConfig();const handler=createAIHandler(c,{mockTransport:async(url,init)=>{assert.equal(url,'https://api.deepseek.com/responses');payload=JSON.parse(init.body);return answer({sourceIds:['evil','process']});},now});
 const body=question();body.messages.unshift({role:'user',content:'Hello'},{role:'assistant',content:'How can I help?'});
 const result=await (await handler(request(body,'/api/chat'))).json();assert.equal(result.sources.length,1);assert.equal(result.sources[0].url,'/en/mortgage-process');assert.equal(payload.model,'test-model');assert.equal(payload.store,false);assert.equal(payload.text.format.strict,true);assert.equal(JSON.parse(payload.input[1].content).answer,'How can I help?');assert.match(payload.instructions,/Avery Harbor/);assert.doesNotMatch(payload.instructions,/Jeremy|Legends/);
});
test('AI retries malformed output twice, no retry on auth/rate limit, output claims fall back',async()=>{
 let calls=0;const handler=createAIHandler(aiConfig(),{mockTransport:async()=>{calls++;return Response.json({status:'completed',output:[{content:[{type:'output_text',text:'not json'}]}]});},now});
 const fallback=await (await handler(request(question(),'/api/chat'))).json();assert.equal(calls,2);assert.equal(fallback.action,'contact');assert.match(fallback.answer,/Avery Harbor/);
 for(const status of [401,402,429]){let tries=0;const h=createAIHandler(aiConfig(),{mockTransport:async()=>{tries++;return Response.json({error:'private'},{status});},now});await h(request(question(),'/api/chat'));assert.equal(tries,1);}
 const unsafe=createAIHandler(aiConfig(),{mockTransport:async()=>answer({answer:'You are approved at 4%.'}),now});assert.equal((await (await unsafe(request(question(),'/api/chat'))).json()).action,'contact');
});
test('measurement rejects arbitrary inputs and serializes only explicit static enums',()=>{
 const measure=createMeasurement(fixture);
 const event=measure.safeEvent('inquiry_accepted',{page:'/en/contact',locale:'en',topic:'va',name:'Private',message:'secret',email:'private@example.invalid',requestId:lead.requestId});
 assert.deepEqual(event,{name:'inquiry_accepted',page:'contact',locale:'en',topic:'va'});
 assert.deepEqual(measure.safeEvent('concierge_open',{page:'/en/contact?email=private@example.invalid',locale:'en',topic:'private'}),{name:'concierge_open',page:'other',locale:'en'});
 assert.equal(measure.safeEvent('private event',{}),null);assert.doesNotMatch(JSON.stringify(event),/Private|secret|@|requestId/);
});
test('streamed body size is enforced without trusting Content-Length',async()=>{
 let calls=0;const handler=createLeadHandler(config(),{mockTransport:async()=>{calls++;return ack();},now});
 const req=request({...lead,message:'x'.repeat(12000)});req.headers.set('content-length','1');
 assert.equal((await handler(req)).status,413);assert.equal(calls,0);
});
test('provider idempotency key is stable across instances and recipient configuration is snapshotted',async()=>{
 const c=config(),keys=[],recipients=[];
 const transport=async(_url,init)=>{keys.push(init.headers['Idempotency-Key']);recipients.push(JSON.parse(init.body).to);return ack();};
 const one=createLeadHandler(c,{mockTransport:transport,now});const two=createLeadHandler(c,{mockTransport:transport,now});
 c.lead.defaultRecipient='changed@example.invalid';
 await one(request(lead));await two(request(lead));assert.equal(keys[0],keys[1]);assert.deepEqual(recipients,[['avery@example.invalid'],['avery@example.invalid']]);
});
test('AI excludes expired/external sources and rejects sources with no support',async()=>{
 const expired=aiConfig();expired.ai.knowledge[0].expiresAt='2026-09-02T00:00:00Z';assert.throws(()=>createAIHandler(expired,{now}),/Invalid site runtime configuration/);
 for(const modify of [c=>c.ai.knowledge[0].url='https://external.example.org/page']){
 let calls=0;const c=aiConfig();modify(c);const handler=createAIHandler(c,{mockTransport:async()=>{calls++;return answer();},now});
 assert.equal((await (await handler(request(question(),'/api/chat'))).json()).action,'contact');assert.equal(calls,0);
 }
 const handler=createAIHandler(aiConfig(),{mockTransport:async()=>answer({sourceIds:['invented']}),now});assert.equal((await (await handler(request(question(),'/api/chat'))).json()).action,'contact');
});
test('AI output cannot inject a URL, recipient action, financial claim or arbitrary followup type',async()=>{
 for(const patch of [{answer:'Visit https://evil.example to continue.'},{answer:'You qualify for this loan.'},{answer:'We submitted your inquiry.'},{action:'send_email'},{followups:[{email:'private@example.invalid'}]}]){
 const handler=createAIHandler(aiConfig(),{mockTransport:async()=>answer(patch),now});const result=await (await handler(request(question(),'/api/chat'))).json();assert.equal(result.action,'contact');assert.doesNotMatch(JSON.stringify(result),/evil|private@example/);
 }
});
test('AI timeout cancels request and diagnostics never contain prompt or response',async()=>{
 const diagnostics=[];let calls=0,signals=[];
 const handler=createAIHandler(aiConfig(),{mockTransport:(_url,init)=>{calls++;signals.push(init.signal);return new Promise(()=>{});},timeoutMs:10,now,onDiagnostic:value=>diagnostics.push(value)});
 const result=await (await handler(request(question('Tell me about private-fixture-topic'),'/api/chat'))).json();assert.equal(result.action,'contact');assert.equal(calls,2);assert.ok(signals.every(s=>s.aborted));assert.equal(diagnostics.length,2);assert.ok(diagnostics.every(d=>d.code==='provider_timeout'));assert.doesNotMatch(JSON.stringify(diagnostics),/private|fixture|question|Bearer/);
});

test('qualification paraphrases cannot bypass output claim boundary',async()=>{
 for(const text of ['Your income and credit meet the requirements for a VA mortgage.','Your income is sufficient for this mortgage.','Tus ingresos cumplen los requisitos para esta hipoteca.']){
  const handler=createAIHandler(aiConfig(),{mockTransport:async()=>answer({answer:text}),now});
  const body=await (await handler(request(question(),'/api/chat'))).json();
  assert.notEqual(body.answer,text);assert.equal(body.action,'contact');
 }
});

test('actual provider requests use per-site EN/ES priority without changing transport safeguards',async()=>{
 for(const locale of ['en','es']){
  const c=aiConfig();c.geography.markets.reverse();let payload;
  const handler=createAIHandler(c,{now,mockTransport:async(url,init)=>{payload=JSON.parse(init.body);return answer();}});
  const result=await handler(request(question(locale==='es'?'¿En qué regiones se enfoca este sitio?':'What regions does this site focus on?',locale),'/api/chat'));
  assert.equal(result.status,200);assert.equal(payload.store,false);assert.equal(payload.model,c.ai.model);
  const primary=c.geography.markets.find(m=>m.id===c.geography.primaryMarketId).label[locale];
  assert.match(payload.instructions,new RegExp(primary));
  assert.ok(payload.instructions.indexOf(primary)<payload.instructions.indexOf(c.geography.markets.find(m=>m.id==='inland').label[locale]));
  assert.match(payload.instructions,/explicit visitor location/);assert.match(payload.instructions,/irrelevant questions/);
 }
});
