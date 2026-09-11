---
name: mortgagewebsitebuilder
description: Build, adapt, or launch premium mortgage websites for a Loan Officer, personal mortgage brand, or Legends Mortgage Team. Use for configuration-driven identity, mortgage-safe AI and lead routing, the established editorial design family, SEO migration, or privacy-safe Google measurement on these sites.
metadata:
  version: 1.2.2
---

# Mortgage Website Builder

Build from the reusable system; bind every professional fact and destination to this site's approved configuration. The Jeremy production release is a quality reference, never a fallback identity. This Skill does not grant publication, spending, account access, legal-agreement acceptance or use of another person's assets.

## Start from the site's facts

Inspect existing project instructions, configuration, brand/profile records, live URLs, hosting, and release evidence before asking questions. Select `personal`, `team`, or `loan-officer`; use the staged [intake contract](references/intake.md) and [configuration model](references/siteconfiguration.md). Missing regulated facts are `HUMAN_INPUT_REQUIRED`. Continue useful local work; do not substitute reference-site values.

For a new project, use `node scripts/scaffold.mjs --config <site.json> --out <new-directory>` with a validated configuration. The packaged React/Vite starter is a representative foundation, not a complete licensed website. For existing sites, adopt patterns selectively and preserve their URL/content contracts. Run the configuration validator for the actual stage, then inspect the generated public/server separation.

## Choose the relevant references

- New brand or layout: [site modes](references/sitemodes.md), [design system](references/designsystem.md), [components](references/components.md), [content architecture](references/contentarchitecture.md).
- Geographic positioning or article imagery: [market and editorial controls](references/market-editorial.md). Use configured weights; primary markets lead discovery and AI context. Require topic-relevant, reviewed, responsive featured images and matching social previews.
- Team discovery or hosted function adaptation: [team runtime contract](references/team-runtime.md).
- AI or inquiries: [AI architecture](references/aiarchitecture.md), [lead routing](references/leadrouting.md), [API/environment contract](references/apis.md).
- Regulated copy, licensing, reviews or privacy: [compliance](references/compliance.md). Approval is property/release-specific; never inherit Jeremy's approval.
- Migration or indexing: [SEO](references/seo.md). Validate against current Schema.org vocabulary; `MortgageBroker` is unsupported, while `FinancialService` describes a financial-services business when appropriate.
- Google setup: [measurement](references/measurement.md). Discover existing accounts/properties first; IDs are per site. The reference's external GA setup was unfinished at extraction.
- Every component: [accessibility](references/accessibility.md). Before release: [testing](references/testing.md) and [deployment](references/deployment.md).

## Non-negotiable contracts

Configuration controls identity, company/individual NMLS, assets, application links, AI persona/knowledge and server lead routes. Team mode uses explicit roster records and server-validated recipient selectors. No cross-person fallbacks, invented claims, unverified locations or copied reviews.

Private keys stay server-side. The model cannot send inquiries or make mortgage decisions. Visitor-reviewed forms acknowledge success only after backend acceptance: the reference contract is HTTP202 plus `accepted:true` and matching `reference`; do not invent a required response field. Provider acceptance and actual inbox delivery are different checks.

Analytics is an allowlisted action projection, never a form/chat/URL dump. Synthetic builds use invalid domains, visible test labels, noindex and disabled external sending; production validation rejects them.

Prove desktop/mobile rendering, keyboard/focus, failure recovery, routing, metadata and isolation. Test the actual risk, not test-count targets. Preserve a verified rollback version and verify the actual production domain after any authorized publication. Report limitations honestly; the starter and finite tests cannot certify legal compliance, universal AI safety or rankings.

[Usage examples](references/usage.md) · [Source provenance and versioning](references/provenance.md) · [Changelog](CHANGELOG.md)
