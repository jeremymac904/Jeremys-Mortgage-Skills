# Mortgage Website Builder configuration module

Dependency-free native Node module, Node 22+. Everything in `examples/` is synthetic and review-only. No real identity, key, service destination or approval is provided.

```sh
npm test
node validate.mjs examples/sampleteam.json preview
node validate.mjs examples/sampleteam.json production
```

The preview command succeeds. The production command intentionally fails for synthetic values, missing regulated facts, evidence and exact-release approval. `generate-examples.mjs` regenerates the three fixtures. It performs no networking.

```js
import {validateSite, publicConfig, resolveLead, configDigest} from './config.mjs';
const result = validateSite(config, {stage: 'preview'}); // {ok, errors:[{path,code,message}]}
const browser = publicConfig(config); // throws if build validation fails
const route = resolveLead(config, {topic:'va',locale:'en',professionalId:'avery-harbor'});
// {recipient,topic,locale,professionalId,ruleIndex}; never sent by this module
const digest = configDigest(config); // SHA-256, canonical object ordering
```

`config.schema.json` is the strict JSON model. The native validator implements the schema keywords used by this model and adds cross-field, routing, release, expiry and privacy checks; it is not a general-purpose implementation of every JSON Schema keyword. Unknown keys fail at every level. Config is public facts plus server configuration, never credentials. Known key formats and private-key/Bearer patterns are rejected with redacted diagnostics; no heuristic scanner can identify every secret embedded inside arbitrary prose.

`build` is the default stage. Build and preview allow clearly synthetic identifiers/destinations and `HUMAN_INPUT_REQUIRED` placeholders, but cannot activate missing lead destinations, AI models/sources, or measurement accounts/consent. Verified evidence and enabled AI sources must be current at every stage. Production additionally rejects synthetic config, `.invalid` destinations, test NMLS identifiers, unknown facts, nonnumeric NMLS, unsupported state codes, missing/current-evidence failures, and unapproved release bindings. A numeric NMLS or a supplied evidence record does not independently verify a real license; the review system must establish that evidence's authenticity.

Keep the source config on the server. `publicConfig` uses an explicit allowlist and returns a detached clone. It excludes lead routing/recipient allowlists, deployment IDs, migration denylist, AI persona/model/knowledge/boundaries, compliance evidence/review, Google property ID and Search Console ownership. Public business/professional contact details intentionally remain public. The public measurement ID is exposed only when measurement is enabled; it is an identifier, not a credential.

Routing supports `buy`, `refinance`, `va`, `invest`, `question`, `realtor`, and `team`. `locale` must be enabled. Rules match specified fields and rank by specificity; equal-specificity overlaps fail. A selected unknown officer always throws. A selected team member needs an explicit member route; team fixtures include a topic/locale-independent route for each member with different recipients. An inquiry with no selected team member may use the explicitly configured team default. Every destination must appear in `allowedRecipients`. Lead delivery, acknowledgement, idempotency, consent and UI submission are runtime responsibilities, not performed by this module.

Production evidence uses `{id,subject,status,source,verifiedAt,expiresAt,reviewer}`. Dates must include a timestamp and refer to current verification. Required subjects are `company`, `professional:<id>` for every public person, `privacy`, `disclosures`, plus `program:<id>`, `review:<id>`, `claim:<id>`, `media:<id>` for all applicable content. Enabled subsystems also require `lead-routing`, `ai`, or `measurement`. Professional evidence must substantiate the full configured identity, contact, licensing and state coverage. `source` is a durable source/approval reference; the validator checks presence and timestamps, not whether the source is authentic or authoritative. Add records only after actual verification.

`compliance.review` requires `APPROVED`, a real reviewer/role, and exact `sourceCommit`, `domain`, and `configDigest`. Production also requires an independently supplied `release` option with the same three values. `configDigest` includes all configuration except the review object itself, avoiding circular hashing. To approve: freeze configuration, calculate digest, have the reviewer approve that candidate, store the review record, then call production validation using the actual immutable release commit/domain/digest. Any content, destination, evidence, or configuration change changes the digest. Review fields are excluded from that hash; their authenticity/authorization must be enforced by the surrounding release process.

Optional extension `migration:{sourceIdentities:[],sourceDomains:[]}` rejects literal source-person/domain leftovers anywhere outside that private denylist. The caller must supply the source identities discovered during intake; an empty list cannot discover an unknown source automatically. It is not public output. No default identity from a reference is present in this module.

Other typed extensions: design tokens are `primary`, `accent`, `background`, `text`, `fontFamily`, `headingFontFamily`. Reviews include `id,author,text:{en,es},sourceUrl,rating,publishedAt,relationship`; claims include `id,text:{en,es},sourceUrl`; media include `id,kind,src,alt:{en,es},rights`; AI knowledge includes `id,title:{en,es},text:{en,es},url,verifiedAt,expiresAt`. No optional media, reviews, claims, booking or measurement data is invented: empty arrays/null mean intentionally absent, while missing required facts use `HUMAN_INPUT_REQUIRED`.

Tests were authored before implementation and first failed because the module did not exist. Additional expiry/source tests were added and failed before their implementation. The artificial production candidate in tests validates gate mechanics only; it is not a verified professional, approved compliance copy or deployable example. No tests call external APIs or read credentials.

Optional intake fields are typed without guessing missing facts: company `legalName,branchNmls,address`; professional `legalName,branchNmls,textPhone,approvedServiceAreas,address,shortBio,longBio,specialties,positioning`; optional `team:{name,nmls?,legalName?}`; `content.teamPhotos`, `content.reviewSources`, `content.approvedStats`; `compliance.requiredStateDisclosures`; `environment.services`; and `deployment.preview`/`deployment.production`. Addresses have `line1,line2,city,region,postalCode,country` (`line2` may be null). Positioning uses `va,investor,first-buyer,realtor,recruiting,purchase,refinance`. State disclosures contain `state,text:{en,es},professionalIds`. Services contain `id,required,serverOnly,envVars,status`; only environment variable names belong here, never values. Required services need `verified` status for production, and server-only variables reject client prefixes. Environment details remain private. Preview/production targets have `domain,siteId`.

Declared optional team identity, review sources, stats, photos and state disclosures additionally require current evidence subjects `team`, `review-source:<id>`, `statistic:<id>`, `media:<id>` and `state-disclosure:<state>`. The surrounding intake/release process remains responsible for determining which state disclosures and services are required; an absent optional field does not establish that it is inapplicable. `extend-intake.mjs` is the idempotent schema-extension helper used during construction; the committed JSON schema is the runtime source. Static JSON import supports Node 22 and function bundling without filesystem-relative schema reads.

Media entries additionally support optional `poster` and `captions:{en?,es?}` asset URLs. Production video requires a safe poster URL and a safe `.vtt` caption asset for every enabled language. Supplied unsafe URLs fail build validation; no rights text is fabricated. Rights still require supplied content and current `media:<id>` evidence at production. URL validation establishes configuration shape, not asset existence, MIME correctness, caption timing, translation quality or rights authenticity; acceptance must inspect the actual assets. Public projection preserves posters/captions, required state disclosures, company branch/address fields, and professional branch/address/text-phone fields.
