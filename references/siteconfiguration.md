# Site configuration: actual packaged contract

The authoritative implementation is `scripts/config/config.schema.json` plus `scripts/config/config.mjs`; `scripts/config/validate.mjs` provides the CLI. The generated site receives these under `lib/config`. Keep `site.config.json` private and generate `src/site.public.json` with `publicConfig()`. Never import the full site object into browser code.

The schema rejects undeclared keys. Use `HUMAN_INPUT_REQUIRED` for an unknown required textual fact during local preparation, `null` only where the schema permits it, and empty arrays for absent optional content. Do not add guessed fields or set enabled services to unusable defaults. See the packaged sample JSON files for a complete valid shape.

## Top-level fields

| Field | Meaning and important constraints |
| --- | --- |
| `mode`, `synthetic` | `personal`, `loan-officer`, or `team`; explicit synthetic boolean. The first two modes require exactly one professional. Synthetic always fails production |
| `brand` | `name`, `tokens`, localized `hero`, and `tagline`. Tokens are `primary`, `accent`, `background`, `text`, `fontFamily`, and `headingFontFamily` |
| `company` | Required `name` and company `nmls`; optional `legalName`, `branchNmls`, and structured `address`. Never inherit the reference affiliation |
| `professionals` | One to 100 records with `id`, `name`, `title`, `nmls`, `states`, `phone`, `email`, `applicationUrl`, localized `bio`, nullable `headshot`, and `socials` |
| `primaryProfessionalId` | Must identify a declared professional; it is not permission to use that person as a routing fallback |
| `domain`, `languages` | An HTTPS origin or hostname without paths, credentials, or ports; enabled language choices are `en` and `es` |
| `contact` | Public `email`, `phone`, and nullable `bookingUrl`. This is separate from server recipients |
| `privacy` | `contactName`, `email`, `phone`, and localized `notice`, matched to actual processing |
| `geography` | Optional during local intake; required before preview/production. `primaryMarketId`, localized market labels and positive weights totaling 100; see [market/editorial contract](market-editorial.md) |
| `content` | Required arrays `programs`, `reviews`, `claims`, and `media`; optional `teamPhotos`, `reviewSources`, `approvedStats`, and `articles`. Stable IDs identify records and their evidence subjects |
| `lead` | `enabled`, `defaultRecipient`, `rules`, and `allowedRecipients`; private server routing only |
| `ai` | `enabled`, `displayName`, `persona`, nullable `model`, `knowledge`, and `prohibitedClaims` |
| `measurement` | `enabled`, nullable `measurementId`, `propertyId`, `searchConsole`, and `consent` |
| `compliance` | Localized `equalHousing` and `disclosures`, plus `evidence` and exact-candidate `review`; optional `requiredStateDisclosures` bind localized copy to a state and declared professional IDs |
| `deployment` | Required `siteId`; optional `preview` and `production` objects each hold their own `domain` and `siteId`. Never copy the reference host binding |
| `migration` | Optional `sourceIdentities` and `sourceDomains` denylist for detecting reference data outside this provenance list |
| `team` | Optional team `name` with optional nullable `nmls` and `legalName`; distinct from individual and company records |
| `environment` | Optional `services` inventory with service `id`, `required`, `serverOnly`, `envVars`, and `status`. Store names and configuration status only, never values |

Every localized object currently requires both `en` and `es`, even if the enabled language list contains only one. This structural requirement does not authorize an unreviewed translation or require publishing an unused language. Identifiers use lowercase hyphen-separated slugs and must be unique within their collection. Production individual/company NMLS values must be numeric, and states must use recognized state/territory codes; those format checks do not establish actual authority.

Professional records can also include `legalName`, `branchNmls`, `textPhone`, `approvedServiceAreas`, structured `address`, localized `shortBio`/`longBio`, `specialties`, and `positioning`. Positioning choices are `va`, `investor`, `first-buyer`, `realtor`, `recruiting`, `purchase`, and `refinance`. These fields describe approved content; a `textPhone` value does not establish SMS consent or activate texting. An address contains `line1`, nullable `line2`, `city`, `region`, `postalCode`, and `country`.

Content records carry their defined fields: programs have localized title/description; reviews have author, localized text, source URL, rating, date, and relationship; claims have localized text and source URL; media/team photos have kind, source, localized alt text, and rights. Review sources carry platform, URL, and dates; approved statistics carry localized label, value, and source URL. Optional unsupported content stays absent. The schema does not directly encode every governed fact, such as caption assets or detailed program-state permissions. When the actual site needs more, extend the contract deliberately with validation and migration notes; do not hide extra configuration in free text or claim the validator checks it.

## Validation stages and examples

```sh
node scripts/config/validate.mjs examples/sampleloanofficer.json build
node scripts/config/validate.mjs examples/sampleteam.json preview
node scripts/config/validate.mjs site.json production release.json
```

The CLI prints validation results and the computed configuration digest, with exit code 0 for success, 1 for validation failure, and 2 for missing/unparseable input. The third argument is required for meaningful production validation; it contains independently supplied `sourceCommit`, `domain`, and `configDigest` values for the candidate.

`build` and `preview` run the same shape and semantic checks except that preview requires an explicit geographic strategy. They check things such as unknown keys, source-identity residue, duplicate IDs in the implemented collections, safe URL formats, explicit enabled-service settings, and routing consistency. They allow unresolved review facts needed for preparation, but evidence marked verified must have valid current dates. They do not themselves enforce a visible preview banner, noindex, network isolation, or hosted behavior; those are runtime and acceptance obligations.

`production` adds rejection of synthetic/placeholder data, required current evidence, recognized identifier/state formats, current AI knowledge when active, human approval, and exact release binding. It does not contact licensing registries, authenticate a hosting account, validate a real GA property, or inspect what a human actually reviewed.

```js
import { configDigest, validateSite, publicConfig, resolveLead }
  from './scripts/config/config.mjs';

const result = validateSite(site, { stage: 'preview' });
if (!result.ok) throw new Error('Resolve configuration errors first.');

const browserSite = publicConfig(site);
const route = resolveLead(site, {
  topic: 'question',
  locale: 'en',
  professionalId: site.primaryProfessionalId,
});
// Keep route.recipient on the server. Resolving a route sends nothing.
const digest = configDigest(site);
```

## Routing, services, and exposure

Enabled lead routing requires an explicit valid default recipient and allowlist. Rules may specify `topic`, `locale`, and/or `professionalId`; the most specific matching rule wins. Supported topics are `buy`, `refinance`, `va`, `invest`, `question`, `realtor`, and `team`. Reject unknown selectors, equally specific overlapping rules, and destinations outside the allowlist. Team members require their own default rule. See [leadrouting.md](leadrouting.md).

Enabled AI requires an explicit model, nonempty knowledge, prohibited claims, and current knowledge verification/expiry dates at every validation stage. Knowledge URLs must use HTTPS when provided. Enabled measurement requires a shaped `G-…` ID, numeric property ID, and `consent.approved`. Environment inventory entries marked required must have `verified` status in production, and server-only variables may not use client-exposed prefixes. These are configuration checks, not proof of provider health, actual variable presence, or functional consent. Runtime must enforce approved knowledge destinations, host boundaries, and synthetic network blocking. In particular, a synthetic example can have `lead.enabled: true` to test routes while still being forbidden to send externally.

`publicConfig()` validates at build stage and returns a cloned allowlist: identity/brand, optional team identity, public contacts, content, minimal assistant display state, applicable measurement settings, and public disclosures including declared state disclosures. It excludes lead destinations/rules, AI persona/model/knowledge, evidence/review records, deployment and environment configuration, and migration denylists. Public professional emails are deliberately public identity fields, not server routing instructions. Secret-looking-value scanning is an additional control, not comprehensive secret detection.

## Evidence and exact release binding

Evidence records contain `id`, `subject`, `status`, `source`, `verifiedAt`, `expiresAt`, and `reviewer`. Required production subjects include `company`, `professional:<id>`, `privacy`, `disclosures`, and one `program:<id>`, `review:<id>`, `claim:<id>`, `media:<id>`, or `article:<id>` for each declared base content record. Optional team photos also use `media:<id>`; approved statistics use `statistic:<id>` and review sources use `review-source:<id>`. Declared state disclosures add `state-disclosure:<state>`, a declared team adds `team`, and active services add `lead-routing`, `ai`, and `measurement`. Verified and expiry dates must be valid and current at the supplied validation time.

The review contains `decision`, `reviewer`, `role`, `sourceCommit`, `domain`, and `configDigest`. Production requires `APPROVED`. `configDigest()` hashes a stable JSON representation excluding the review object itself; both the review and independently supplied release record must match that digest and the exact domain/commit. The validator compares those records; the release process must establish that the claimed source commit and accepted artifact are real. Changing configuration after approval requires a new digest and applicable review. The reference approval is never substituted for this site's record.

## Video asset contract

Media uses `kind`, `src`, localized `alt`, and documented `rights`. Optional `poster` and localized `captions` are public URLs. Production video requires a safe poster and a `.vtt` caption URL for every enabled language. Validation checks URL shape; browser acceptance checks file existence, captions and substantive language equivalence.

## v1.1 migration

Add approved per-site geography before preview/production. Existing local builds may omit it while intake is unresolved. Sites with articles must connect all published entries to the image contract in [market-editorial.md](market-editorial.md). `publicConfig()` includes configured geography but still excludes lead routing and AI persona/knowledge. Market weighting changes the configuration digest and requires the appropriate candidate record update.
