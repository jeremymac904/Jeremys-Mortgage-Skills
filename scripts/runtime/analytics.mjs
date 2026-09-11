const names=new Set(['application_click','inquiry_accepted','inquiry_failure','phone_click','email_click','concierge_open','concierge_question','concierge_answer','concierge_failure','concierge_handoff','scenario_compare','scenario_download','journey_select','language_select','video_start','video_complete']);
const topics=new Set(['buy','refinance','invest','va','question','realtor','team']);
const intents=new Set(['consumer','realtor','team']);
const placements=new Set(['hero','navigation','footer','contact','chat','program','calculator','team']);
const categories=new Set(['home','about','contact','apply','programs','program','calculator','reviews','team','realtors','join','privacy','legal','blog','video','investors','other']);
const paths={'/':'home','/about':'about','/contact':'contact','/apply':'apply','/loan-options':'programs','/calculator':'calculator','/reviews':'reviews','/team':'team','/agents':'realtors','/join':'join','/privacy':'privacy','/legal':'legal','/blog':'blog','/vlog':'video','/youtube':'video','/investors':'investors','/inversionistas':'investors'};
export function createMeasurement(config,{pagePaths={}}={}) {
 const locales=new Set((config.languages||[]).filter(l=>['en','es'].includes(l)));
 const approvedPaths=new Map(Object.entries(paths));
 for(const locale of locales)for(const [path,category]of Object.entries(paths))approvedPaths.set(`/${locale}${path==='/'?'':path}`,category);
 for(const program of config.content?.programs||[])if(/^[a-z0-9-]{1,80}$/.test(program.id))for(const locale of ['',...locales])approvedPaths.set(`${locale?'/'+locale:''}/loan-options/${program.id}`,'program');
 for(const [path,category]of Object.entries(pagePaths))if(/^\/[a-z0-9/-]{0,160}$/.test(path)&&categories.has(category))approvedPaths.set(path,category);
 const mediaIds=new Set((config.content?.media||[]).map(m=>m.id).filter(id=>/^[a-z0-9-]{1,80}$/.test(id)));
 return {safeEvent(name,context={}) {
  if(!names.has(name))return null;
  const event={name,page:approvedPaths.get(context.page)||'other'};
  if(locales.has(context.locale))event.locale=context.locale;
  if(topics.has(context.topic))event.topic=context.topic;
  if(intents.has(context.intent))event.intent=context.intent;
  if(placements.has(context.placement))event.placement=context.placement;
  if(mediaIds.has(context.mediaId))event.mediaId=context.mediaId;
  return Object.freeze(event);
 }};
}
export function acceptedInquiry(response,expectedId){return typeof expectedId==='string'&&expectedId.length>0&&response?.status===202&&response.body?.accepted===true&&response.body.reference===expectedId;}
