# Team runtime contract

Use this for multi-officer discovery, explicit handoffs, and Netlify previews. It extends the reusable engine without inheriting a reference roster.

## Structured discovery before model generation

Pass `rosterReply(question, locale)` as an option to `createAIHandler`. It runs only after request/origin/input validation and the private-data gate; matched answers still use the rate limit. Return `null` for general education or a bounded response object for deterministic discovery. The callback is trusted server code, never user or model code.

Maintain site-specific evidence records keyed by configured professional ID: public source URL, checked date, verified languages, specialties, market connections, and the evidence status of each field. Company profile state lists and independent licensing verification are separate facts. A license does not establish a primary market. Unknown facts remain unavailable to matching.

Intersect all recognized criteria, return all supported choices, and provide an honest no-match/human path. A language must be source-supported; never infer it from a name. Handle exact names, abbreviations, overlapping state names such as Virginia/West Virginia, stale evidence, and contradictory criteria. Do not use a primary officer as a fallback. Market aliases belong in this site's configuration, not the reusable runtime.

Response shape: `{answer, people:[{id,name,nmls}], sources:[], followups:[], action:"none"|"contact", video:null}`. Derive every person from the validated configuration and evidence. Client cards independently validate IDs and build local profile links from configuration. The model does not choose recipients or application URLs. The package exposes the hook; matching vocabulary and evidence collection remain site-specific.

## Hosting and sending

The Netlify wrapper uses `createNetlifyAdapter(site, handlerFactory, options)`. It verifies `context.site.id` against `deployment.siteId`, then admits only the exact immutable origin composed from trusted `context.deploy.id` and `context.site.name`. It does not trust request headers to choose another site. Missing context returns 503; an unrelated origin returns 403. Canonical requests remain subject to the engine's exact-origin rule.

Use scoped preview credentials only when authorized. GET availability, a successful build, and a 200 page are not delivery evidence. Exercise an authorized labeled test, confirm HTTP202/accepted/reference, and inspect the destination inbox separately. Per-officer mock tests cover all configured routing branches without emailing every officer.

## Editorial identity

A team may publish as an Organization. Related officers and reviewers are separate roles: a link to an officer does not make them an author. Preserve truthful author archives or education relationships. Do not fabricate first-person stories, approvals, testimonials, or publication dates to fill a template. Review the final rendered content and all source modules represented by the release commit, not just the central configuration digest.

## Acceptance and limits

Require negative tests for foreign origins, malformed provider responses, missing acceptance IDs, rejected private input followed by recovery, duplicate/retry behavior, stale sources, unrecognized selectors, and cross-person leakage. Test directory filters, actual application attribution, EN/ES disclosures, and hosted mobile journeys. This contract does not certify licensing or legal compliance. Exact-candidate human review remains property-specific.


### Standard Netlify PR preview URLs (1.2.1)

The immutable deployment URL and the standard `deploy-preview-<number>` alias are different origins. A successful GitHub build does not prove either function works through the alias. `netlify-build.mjs` validates Netlify's read-only build variables (CONTEXT, SITE_ID, SITE_NAME, DEPLOY_ID, REVIEW_ID and DEPLOY_PRIME_URL), returns only site/deploy IDs and the exact PR origin, and never copies environment secrets. Build writes this to a generated server-only JSON module. The adapter admits that one alias only when its site/deploy IDs match trusted runtime context and its hostname belongs to the same site. Other PR aliases, foreign hosts, invalid protocols and stale bindings are rejected. Local/production/missing metadata returns null; the immutable origin still works. Do not broaden to wildcard netlify.app. The starter build must run before deploying its functions. Branch-deploy aliases are not enabled by this helper; use the immutable URL until separately configured and proven.

Primary source: https://docs.netlify.com/build/configure-builds/environment-variables/. Hosted evidence: Legends draft PR4, application source9fb8289, runtime through its standard PR alias. This is preview evidence, not production certification.
