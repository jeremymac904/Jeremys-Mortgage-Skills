# Search and URL migration

Capture the existing live sitemap, canonical URLs, indexability, redirects, important links, and metadata before changing a site. Keep one exact route and translation manifest as the source for prerendered visible HTML, canonical/hreflang tags, sitemap entries, and host redirects.

Preserve working URLs where possible. A changed URL needs a tested permanent redirect to a real destination; a blanket SPA fallback is not migration. For example, inspect existing `/mortgages/va` and `/contact-me` content before mapping them to the actual approved VA and contact routes. Record each source, destination, status, and expected final page. Do not guess a destination that the new site has not created.

Unknown, case-invalid, unsupported-language, and missing-record routes must return a real HTTP 404 with noindex in raw and hydrated HTML. Preserve valid asset case. Local router tests are insufficient for host-specific redirects and fallback behavior.

## Metadata and rendered content

Derive the canonical origin from verified site configuration. Check root/`www`/TLS behavior, one intended canonical per page, robots, absence of accidental noindex, a 200-response sitemap with canonical URLs, useful unique titles/descriptions, and a working Open Graph image with the right content type. Hreflang must describe actual translated routes and be reciprocal. Do not invent translations; label a genuine English fallback when needed.

Keep meaningful article and page content in the HTML without requiring JavaScript or motion. Lazy-load expensive interactions and full article collections when appropriate, while preserving crawlable links and visible body content. The reference disabled Netlify Pretty URLs to preserve slashless canonicals and used generated exact redirects plus a case-aware edge 404 fallback. Reproduce required behavior on the target host rather than assuming every host shares those settings.

## Structured data

JSON parsing checks syntax, not vocabulary or truth. Use supported types appropriate to actual visible content: `WebSite`, `WebPage`, `Person`, `Organization`, `FinancialService`, `Service`, `BreadcrumbList`, `Article`/`BlogPosting`, and `VideoObject`. A `LocalBusiness` representation needs an actual approved eligible location. Do not invent addresses, reviews, ratings, or verification claims to complete a schema template.

The extraction found that `MortgageBroker` was absent from the official Schema.org vocabulary; the reference production correction was still pending in separate measurement work. Do not copy that unsupported type. Recheck the [official vocabulary](https://schema.org/version/latest/schemaorg-current-https.jsonld) and [Schema Markup Validator](https://validator.schema.org/). Google's Rich Results Test addresses supported Google features, not all vocabulary or claim accuracy.

Do not build ordinary business FAQ schema on the assumption of general Google FAQ rich results. Do not use `QAPage` for authored business FAQs, prioritize `Speakable` for this site category, or describe `llms.txt` as a Google ranking tactic. Make no ranking, indexing-date, or AI-citation promise.

## Search Console

Discover existing ownership and properties first; use a Domain property when practical and appropriate. Ownership verification is separate from indexing. Submit the actual canonical sitemap once and record processing status: submission acknowledgement is not successful processing. If Google reports a fetch error, retain the evidence and investigate the live fetch path instead of inventing alternate URLs or repeatedly submitting duplicates. Recheck [Google's sitemap guidance](https://support.google.com/webmasters/answer/7451001).
