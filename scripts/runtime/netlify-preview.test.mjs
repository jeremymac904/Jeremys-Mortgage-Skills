import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBinding} from './netlify-build.mjs';
import {createNetlifyAdapter} from './netlify.mjs';
const site={deployment:{siteId:'synthetic-site'}};
const env={CONTEXT:'deploy-preview',SITE_ID:'synthetic-site',SITE_NAME:'synthetic-team',DEPLOY_ID:'a'.repeat(24),REVIEW_ID:'7',DEPLOY_PRIME_URL:'https://deploy-preview-7--synthetic-team.netlify.app',RESEND_API_KEY:'DO_NOT_COPY_TEST'};
const ctx={site:{id:'synthetic-site',name:'synthetic-team'},deploy:{id:'a'.repeat(24)},ip:'192.0.2.5'};
test('build binding copies only provider identity, never arbitrary environment values',()=>{
 assert.deepEqual(previewBinding(site,env),{siteId:env.SITE_ID,deployId:env.DEPLOY_ID,origin:env.DEPLOY_PRIME_URL});
 for(const change of [{CONTEXT:'production'},{CONTEXT:'branch-deploy'},{SITE_ID:'other'},{SITE_NAME:'synthetic-team.evil'},{DEPLOY_ID:'missing'},{REVIEW_ID:'7/else'},{DEPLOY_PRIME_URL:env.DEPLOY_PRIME_URL+'.evil'},{DEPLOY_PRIME_URL:env.DEPLOY_PRIME_URL+'/path'}])assert.equal(previewBinding(site,{...env,...change}),null);
 assert.equal(previewBinding(site,{}),null);
});
test('runtime adds just the binding matching the current trusted site and deploy',async()=>{
 let allowed;
 const factory=(_,o)=>async()=>{allowed=o.allowedOrigins;return new Response(null,{status:204});};
 for(const [binding,extra] of [
  [previewBinding(site,env),true],
  [{...previewBinding(site,env),deployId:'b'.repeat(24)},false],
  [{...previewBinding(site,env),siteId:'other'},false],
  [{...previewBinding(site,env),origin:'https://deploy-preview-7--other.netlify.app'},false],
  [null,false]
 ]){
  const h=createNetlifyAdapter(site,factory,{previewBinding:binding});await h(new Request('https://example.invalid'),ctx);
  assert.deepEqual(allowed,['https://'+'a'.repeat(24)+'--synthetic-team.netlify.app',...(extra?[env.DEPLOY_PRIME_URL]:[])]);
 }
});
