import {validateEditorial} from './editorial.mjs';
import {createHash} from 'node:crypto';
import configSchema from './config.schema.json' with {type:'json'};
export const schema = configSchema;
export const HUMAN_INPUT_REQUIRED = 'HUMAN_INPUT_REQUIRED';
const topics=['buy','refinance','va','invest','question','realtor','team'];
const states=new Set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC PR GU VI AS MP'.split(' '));
const unknown=v=>typeof v!=='string'||!v.trim()||/HUMAN_INPUT_REQUIRED|UNSPECIFIED|PLACEHOLDER/i.test(v)||/\bTODO\b|\bTBD\b/.test(v)||/^(?:unknown|pending|n\/?a|not provided|not verified|unverified)$/i.test(v.trim());
const email=v=>typeof v==='string'&&!unknown(v)&&v.length<=254&&/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i.test(v);
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v));
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;

export function configDigest(config){
  const body=structuredClone(config);
  if(body?.compliance)delete body.compliance.review;
  return createHash('sha256').update(JSON.stringify(stable(body))).digest('hex');
}

function shape(value, rule, path, errors){
  if(rule.$ref)return shape(value,schema.$defs[rule.$ref.split('/').at(-1)],path,errors);
  const push=(code,message)=>errors.push({path,code,message});
  if(rule.enum&&!rule.enum.includes(value))push('enum','Value is outside the allowed choices.');
  const kind=value===null?'null':Array.isArray(value)?'array':typeof value;
  if(rule.type&&!(Array.isArray(rule.type)?rule.type:[rule.type]).includes(kind)){push('type','Value has the wrong JSON type.');return;}
  if(kind==='object'){
    for(const key of rule.required||[])if(!Object.hasOwn(value,key))errors.push({path:`${path}.${key}`,code:'required_key',message:'Required key is missing.'});
    for(const key of Object.keys(value)){
      if(rule.additionalProperties===false&&!Object.hasOwn(rule.properties||{},key))errors.push({path:`${path}.${key}`,code:'unknown_key',message:'Unknown fields are not allowed; secrets never belong in site config.'});
      else if(rule.properties?.[key])shape(value[key],rule.properties[key],`${path}.${key}`,errors);
    }
  }
  if(kind==='array'){
    if(rule.minItems&&value.length<rule.minItems)push('min_items','Too few items.');
    if(rule.maxItems&&value.length>rule.maxItems)push('max_items','Too many items.');
    if(rule.uniqueItems&&new Set(value.map(v=>JSON.stringify(v))).size!==value.length)push('duplicate_value','Duplicate array values.');
    if(rule.items)value.forEach((v,i)=>shape(v,rule.items,`${path}[${i}]`,errors));
  }
  if(kind==='string'){
    if((rule.minLength&&value.length<rule.minLength)||(rule.maxLength&&value.length>rule.maxLength))push('length','Invalid text length.');
    if(rule.pattern&&!new RegExp(rule.pattern).test(value))push('pattern','Text does not match the required format.');
  }
  if(kind==='number'&&((rule.minimum!==undefined&&value<rule.minimum)||(rule.maximum!==undefined&&value>rule.maximum)||!Number.isFinite(value)))push('number_range','Number outside the allowed range.');
}

function walk(value,visit,path='$'){
  if(typeof value==='string')visit(value,path);
  else if(Array.isArray(value))value.forEach((v,i)=>walk(v,visit,`${path}[${i}]`));
  else if(value&&typeof value==='object')for(const [k,v]of Object.entries(value))walk(v,visit,`${path}.${k}`);
}
const safeUrl=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!/[\r\n]/.test(v);}catch{return false;}};
const assetUrl=v=>safeUrl(v)||typeof v==='string'&&/^\/(?!\/)[a-zA-Z0-9/_.,%-]+$/.test(v)&&!v.includes('..');
const captionUrl=v=>assetUrl(v)&&/\.vtt$/i.test(new URL(v,'https://assets.example.invalid').pathname);
const specificity=rule=>['topic','locale','professionalId'].filter(key=>rule[key]!==undefined).length;
const overlaps=(a,b)=>['topic','locale','professionalId'].every(key=>a[key]===undefined||b[key]===undefined||a[key]===b[key]);

export function validateSite(config,{stage='build',now=Date.now(),release}={}){
  const errors=[];
  const add=(path,code,message)=>errors.push({path,code,message});
  if(!['build','preview','production'].includes(stage))return {ok:false,errors:[{path:'options.stage',code:'stage',message:'Stage must be build, preview or production.'}]};
  try{shape(config,schema,'$',errors);}catch{return {ok:false,errors:[{path:'$',code:'invalid_json',message:'Config must be a finite JSON object.'}]};}
  if(errors.length)return {ok:false,errors};
  validateEditorial(config,stage,add);
  const production=stage==='production';
  const clock=now instanceof Date?now.getTime():typeof now==='string'?Date.parse(now):now;
  if(!Number.isFinite(clock))add('options.now','invalid_date','now must be a valid date or timestamp.');
  if(production&&config.synthetic)add('$.synthetic','synthetic_production','Synthetic configurations cannot be released.');
  walk(config,(value,path)=>{
    if(/(?:sk-|sk_live_|rk_live_|AIza|AKIA)[A-Za-z0-9_-]{16,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|Bearer\s+\S{12,}/.test(value))add(path,'secret_value','Secret-looking content is prohibited; value redacted.');
    if(production&&unknown(value))add(path,'required_fact','Unknown facts must be supplied and approved before release.');
    if(production&&/\.invalid(?:[/:\s]|$)|TEST-(?:LO|CO)-|\bDEMO\b/i.test(value)&&!path.startsWith('$.migration.'))add(path,'synthetic_value','Synthetic destination or identifier is not production-ready.');
  });
  const deny=[...(config.migration?.sourceIdentities||[]),...(config.migration?.sourceDomains||[])].filter(v=>!unknown(v));
  walk(config,(value,path)=>{if(!path.startsWith('$.migration.')&&deny.some(v=>value.toLowerCase().includes(v.toLowerCase())))add(path,'source_identity','A source-site identity or domain remains in the configuration.');});
  const unique=(items,path)=>{const seen=new Set();items.forEach((item,i)=>{if(seen.has(item.id))add(`${path}[${i}].id`,'duplicate_id','IDs must be unique in their collection.');seen.add(item.id);});};
  unique(config.professionals,'$.professionals');
  for(const [collection,items] of Object.entries(config.content))unique(items,`$.content.${collection}`);
  unique(config.ai.knowledge,'$.ai.knowledge');unique(config.compliance.evidence,'$.compliance.evidence');
  const ids=new Set(config.professionals.map(p=>p.id));
  if(!ids.has(config.primaryProfessionalId))add('$.primaryProfessionalId','unknown_professional','Primary professional must be declared.');
  if(config.mode!=='team'&&config.professionals.length!==1)add('$.professionals','mode_roster','Personal and loan-officer modes require exactly one professional.');
  const checkEmail=(value,path,required=false)=>{if((required||!unknown(value))&&!email(value))add(path,'invalid_email','A valid configured email is required.');};
  for(const [section,data]of [['contact',config.contact],['privacy',config.privacy]])checkEmail(data.email,`$.${section}.email`,production);
  config.professionals.forEach((p,i)=>{checkEmail(p.email,`$.professionals[${i}].email`,production);if(!unknown(p.applicationUrl)&&!safeUrl(p.applicationUrl))add(`$.professionals[${i}].applicationUrl`,'unsafe_url','Application URL must be HTTPS without credentials.');if(p.headshot!==null&&!unknown(p.headshot)&&!assetUrl(p.headshot))add(`$.professionals[${i}].headshot`,'unsafe_url','Headshot must be a safe local asset or HTTPS URL.');for(const [network,url]of Object.entries(p.socials))if(!unknown(url)&&!safeUrl(url))add(`$.professionals[${i}].socials.${network}`,'unsafe_url','Social URL must be HTTPS.');if(production){if(!/^\d{1,12}$/.test(p.nmls))add(`$.professionals[${i}].nmls`,'invalid_nmls','A source-verified numeric individual NMLS is required.');if(p.states.some(s=>!states.has(s)))add(`$.professionals[${i}].states`,'invalid_state','State coverage must use recognized state/territory codes and matching evidence.');}});
  if(production&&!/^\d{1,12}$/.test(config.company.nmls))add('$.company.nmls','invalid_nmls','A source-verified numeric company NMLS is required.');
  if(config.contact.bookingUrl!==null&&!unknown(config.contact.bookingUrl)&&!safeUrl(config.contact.bookingUrl))add('$.contact.bookingUrl','unsafe_url','Booking URL must be HTTPS.');
  if(!unknown(config.domain)){try{const u=new URL(config.domain.includes('://')?config.domain:`https://${config.domain}`);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||u.port||!u.hostname.includes('.'))throw Error();}catch{add('$.domain','invalid_domain','Domain must be an HTTPS origin or hostname, without paths, credentials or ports.');}}
  for(const [list,key,allowAsset]of [['reviews','sourceUrl',false],['claims','sourceUrl',false],['media','src',true]])config.content[list].forEach((entry,i)=>{if(!unknown(entry[key])&&!(allowAsset?assetUrl(entry[key]):safeUrl(entry[key])))add(`$.content.${list}[${i}].${key}`,'unsafe_url','Source must be an approved HTTPS URL or supported local asset.');});
  for(const [list,key,allowAsset]of [['reviewSources','url',false],['approvedStats','sourceUrl',false],['teamPhotos','src',true]])(config.content[list]||[]).forEach((entry,i)=>{if(!unknown(entry[key])&&!(allowAsset?assetUrl(entry[key]):safeUrl(entry[key])))add(`$.content.${list}[${i}].${key}`,'unsafe_url','Optional sources/assets must use safe URLs.');});
  for(const list of ['media','teamPhotos'])(config.content[list]||[]).forEach((entry,i)=>{
    const path=`$.content.${list}[${i}]`;
    if(entry.poster!==undefined&&!unknown(entry.poster)&&!assetUrl(entry.poster))add(`${path}.poster`,'unsafe_url','Video poster must use a safe local asset or HTTPS URL.');
    for(const [locale,url]of Object.entries(entry.captions||{}))if(!unknown(url)&&!captionUrl(url))add(`${path}.captions.${locale}`,'invalid_captions','Caption asset must be a safe local or HTTPS WebVTT (.vtt) URL.');
    if(production&&entry.kind==='video'){
      if(unknown(entry.poster)||!assetUrl(entry.poster))add(`${path}.poster`,'video_poster','Production video requires an explicit safe poster asset.');
      for(const locale of config.languages)if(unknown(entry.captions?.[locale])||!captionUrl(entry.captions[locale]))add(`${path}.captions.${locale}`,'video_captions','Production video requires a safe WebVTT caption asset for this enabled language.');
    }
  });
  (config.compliance.requiredStateDisclosures||[]).forEach((entry,i)=>{if(production&&!states.has(entry.state))add(`$.compliance.requiredStateDisclosures[${i}].state`,'invalid_state','Disclosure needs a recognized state code.');if(entry.professionalIds.some(id=>!ids.has(id)))add(`$.compliance.requiredStateDisclosures[${i}].professionalIds`,'unknown_professional','Disclosure references an unknown professional.');});
  (config.environment?.services||[]).forEach((service,i)=>{for(const name of service.envVars)if((service.serverOnly&&/^(?:VITE_|NEXT_PUBLIC_|PUBLIC_)/.test(name))||/^(?:VITE_|NEXT_PUBLIC_|PUBLIC_).*(?:SECRET|PRIVATE|API_KEY|TOKEN)/.test(name))add(`$.environment.services[${i}].envVars`,'client_secret','Private/server-only environment variables cannot use client-exposed prefixes.');if(production&&service.required&&service.status!=='verified')add(`$.environment.services[${i}].status`,'service_unverified','Required production service must have verified configuration.');});
  const lead=config.lead;
  if(lead.enabled&&!email(lead.defaultRecipient))add('$.lead.defaultRecipient','lead_recipient','An enabled lead handler requires an explicit recipient.');
  for(const [i,recipient]of lead.allowedRecipients.entries())if(!email(recipient))add(`$.lead.allowedRecipients[${i}]`,'invalid_email','Allowed recipient must be an email.');
  for(const [recipient,path]of [[lead.defaultRecipient,'$.lead.defaultRecipient'],...lead.rules.map((r,i)=>[r.recipient,`$.lead.rules[${i}].recipient`])])if((lead.enabled||!unknown(recipient))&&!lead.allowedRecipients.includes(recipient))add(path,'recipient_not_allowed','Destination must appear in the explicit recipient allowlist.');
  lead.rules.forEach((rule,i)=>{if(!email(rule.recipient))add(`$.lead.rules[${i}].recipient`,'lead_recipient','Route recipient must be an email.');if(rule.professionalId&&!ids.has(rule.professionalId))add(`$.lead.rules[${i}].professionalId`,'unknown_professional','Route references an unknown professional.');if(rule.locale&&!config.languages.includes(rule.locale))add(`$.lead.rules[${i}].locale`,'unsupported_locale','Route locale is not enabled.');for(let j=0;j<i;j++)if(specificity(rule)===specificity(lead.rules[j])&&overlaps(rule,lead.rules[j]))add(`$.lead.rules[${i}]`,'ambiguous_routing','Equal-specificity overlapping lead rules are prohibited.');});
  if(config.mode==='team'&&lead.enabled)for(const p of config.professionals)if(!lead.rules.some(r=>r.professionalId===p.id&&!r.topic&&!r.locale))add('$.lead.rules','missing_professional_route','Each team member needs an explicit default route covering all supported inquiry topics and locales.');
  if(config.ai.enabled){if(unknown(config.ai.model))add('$.ai.model','ai_model','Enabled AI requires an explicit model.');if(!config.ai.knowledge.length)add('$.ai.knowledge','ai_knowledge','Enabled AI requires approved source material.');if(!config.ai.prohibitedClaims.length)add('$.ai.prohibitedClaims','ai_boundaries','Enabled AI requires explicit prohibited claims.');}
  for(const [i,k]of config.ai.knowledge.entries()){
    if(!unknown(k.url)&&!safeUrl(k.url))add(`$.ai.knowledge[${i}].url`,'unsafe_url','Knowledge source URLs must be HTTPS.');
    if(config.ai.enabled&&(!date(k.verifiedAt)||!date(k.expiresAt)||Date.parse(k.expiresAt)<=clock||Date.parse(k.verifiedAt)>clock||Date.parse(k.expiresAt)<=Date.parse(k.verifiedAt)))add(`$.ai.knowledge[${i}]`,'expired_knowledge','Active AI sources need current verification and expiry.');
  }
  if(!production)for(const [i,e]of config.compliance.evidence.entries())if(e.status==='verified'){
    if(!date(e.verifiedAt)||!date(e.expiresAt)||Date.parse(e.verifiedAt)>clock||Date.parse(e.expiresAt)<=Date.parse(e.verifiedAt))add(`$.compliance.evidence[${i}]`,'invalid_evidence_date','Verified evidence needs valid verification and expiry dates.');
    else if(Date.parse(e.expiresAt)<=clock)add(`$.compliance.evidence[${i}]`,'expired_evidence','Expired evidence requires re-verification.');
  }
  if(config.measurement.enabled){if(!/^G-[A-Z0-9]{4,}$/.test(config.measurement.measurementId||''))add('$.measurement.measurementId','measurement_id','Enabled measurement requires a real configured measurement ID.');if(!/^\d+$/.test(config.measurement.propertyId||''))add('$.measurement.propertyId','measurement_property','Enabled measurement requires its verified property ID.');if(!config.measurement.consent?.approved)add('$.measurement.consent','measurement_consent','Enabled measurement requires an approved consent configuration.');}
  if(production){
    const validEvidence=new Set();
    for(const [i,e]of config.compliance.evidence.entries()){
      const path=`$.compliance.evidence[${i}]`;
      if(e.status!=='verified')add(path,'unverified_evidence','Production evidence must be verified.');
      if(!date(e.verifiedAt)||!date(e.expiresAt)||Date.parse(e.verifiedAt)>clock||Date.parse(e.expiresAt)<=Date.parse(e.verifiedAt))add(path,'invalid_evidence_date','Evidence needs valid verification and expiry dates.');
      else if(Date.parse(e.expiresAt)<=clock)add(path,'expired_evidence','Expired evidence requires re-verification.');
      else if(e.status==='verified'&&!unknown(e.source)&&!unknown(e.reviewer)&&Date.parse(e.verifiedAt)<=clock)validEvidence.add(e.subject);
    }
    const required=['company',...config.professionals.map(p=>`professional:${p.id}`),'privacy','disclosures',...Object.entries(config.content).flatMap(([kind,entries])=>entries.map(e=>`${({programs:'program',reviews:'review',claims:'claim',media:'media',teamPhotos:'media',approvedStats:'statistic',reviewSources:'review-source',articles:'article'})[kind]}:${e.id}`)),...(config.compliance.requiredStateDisclosures||[]).map(d=>`state-disclosure:${d.state}`)];
    if(config.team)required.push('team');
    if(lead.enabled)required.push('lead-routing');if(config.ai.enabled)required.push('ai');if(config.measurement.enabled)required.push('measurement');
    for(const subject of required)if(!validEvidence.has(subject))add('$.compliance.evidence','missing_evidence',`Current verified evidence is required for ${subject}.`);
    const review=config.compliance.review;
    if(review.decision!=='APPROVED')add('$.compliance.review.decision','review_required','Exact-candidate human approval is required.');
    if(!release||unknown(release.sourceCommit)||unknown(release.domain)||unknown(release.configDigest))add('options.release','release_required','Production requires an independently supplied release commit, domain and config digest.');
    else if(!/^[a-f0-9]{40,64}$/i.test(release.sourceCommit)||review.sourceCommit!==release.sourceCommit||review.domain!==release.domain||config.domain!==release.domain||review.configDigest!==configDigest(config)||release.configDigest!==configDigest(config))add('$.compliance.review','review_binding','Review must match this exact source commit, domain and configuration digest.');
  }
  return {ok:errors.length===0,errors};
}

export function resolveLead(config,{topic,locale,professionalId}={}){
  const abort=(code,message)=>{const e=new Error(message);e.code=code;throw e;};
  if(!config?.lead?.enabled)abort('lead_disabled','Lead routing is disabled.');
  if(!topics.includes(topic))abort('unknown_topic','Inquiry topic is not supported.');
  if(!config.languages?.includes(locale))abort('unknown_locale','Inquiry locale is not supported.');
  if(professionalId!==undefined&&!config.professionals?.some(p=>p.id===professionalId))abort('unknown_professional','Professional does not exist; no fallback is permitted.');
  const candidates=config.lead.rules.map((rule,index)=>({rule,index})).filter(({rule})=>['topic','locale','professionalId'].every(key=>rule[key]===undefined||rule[key]===({topic,locale,professionalId})[key]));
  const explicit=config.mode==='team'&&professionalId!==undefined?candidates.filter(({rule})=>rule.professionalId===professionalId):candidates;
  if(config.mode==='team'&&professionalId!==undefined&&!explicit.length)abort('missing_professional_route','Selected professional has no explicit matching route.');
  explicit.sort((a,b)=>specificity(b.rule)-specificity(a.rule));
  if(explicit.length>1&&specificity(explicit[0].rule)===specificity(explicit[1].rule))abort('ambiguous_routing','Matching rules have equal specificity.');
  const selected=explicit[0];const recipient=selected?.rule.recipient??config.lead.defaultRecipient;
  if(!email(recipient))abort('lead_recipient','Explicit lead recipient is missing or invalid.');
  if(!config.lead.allowedRecipients.includes(recipient))abort('recipient_not_allowed','Recipient is outside the configured allowlist.');
  return {recipient,topic,locale,professionalId:professionalId??null,ruleIndex:selected?.index??null};
}

export function publicConfig(config){
  const result=validateSite(config,{stage:'build'});
  if(!result.ok){const error=new Error('Cannot project invalid site config.');error.errors=result.errors;throw error;}
  const {mode,synthetic,brand,company,professionals,primaryProfessionalId,domain,languages,contact,privacy,content,geography}=config;
  return structuredClone({mode,synthetic,brand,company,...(config.team?{team:config.team}:{}),professionals,primaryProfessionalId,domain,languages,contact,privacy,content,...(geography?{geography}:{}),ai:{enabled:config.ai.enabled,displayName:config.ai.displayName},measurement:{enabled:config.measurement.enabled,measurementId:config.measurement.enabled?config.measurement.measurementId:null,consent:config.measurement.consent},compliance:{equalHousing:config.compliance.equalHousing,disclosures:config.compliance.disclosures,...(config.compliance.requiredStateDisclosures?{requiredStateDisclosures:config.compliance.requiredStateDisclosures}:{})}});
}
