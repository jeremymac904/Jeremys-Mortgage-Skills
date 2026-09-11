# Market priority and editorial image quality

Use for geographic positioning, homepage/blog curation, local SEO, article imagery or AI location handling. Preserve an existing site's visual and conversion contracts when correcting these issues.

## Configure strategy before counting copy

`geography` contains `primaryMarketId` and `markets`, each with a unique `id`, localized `label` and positive `weight`. Weights sum to 100 and the primary carries the largest weight (ties allowed). Choose these from approved site context. Unknown strategy is `HUMAN_INPUT_REQUIRED`, never inherited from the reference. Geography may be omitted during local intake, but preview and production validation then fail. A national-only strategy may use one explicitly approved national market at 100. Target geography does not establish a license, office, service availability or review provenance.

The three synthetic examples deliberately use different distributions. They are test strategies, not actual locations, licenses or a universal marketing recommendation. Migrating a v1.0 configuration requires adding its approved strategy before the next preview; no automatic weights are supplied.

Primary identity should lead the hero's supporting context, local discovery, navigation/footer links and metadata where useful. Maintain short premium headings; use supporting sections for service-area context. Keep useful secondary-market content. Make substantial local guides with primary sources and meaningful property/mortgage planning distinctions, not place-name swaps. Verify translations and label real English fallback links.

Count archive volume separately from prominence. Inventory titles, descriptions, headers, article categories, links, home promotions, navigation, footer, schema, AI and language variants. Use mutually exclusive article categories; a reference to Florida can overlap Northeast Florida in text counts. Report the exact denominator and method; neither keyword count nor featured-card percentages measure visitor attention or traffic.

`orderedMarkets()` orders primary first. `curateGuides(geography, posts, count)` apportions a chosen geographic promotion window with largest-remainder quotas, then interleaves priority markets. Posts supply unique `id`, `marketId` and `publishedAt`. National/non-geographic stories are outside this geographic window. Recency orders stories within each market only. The returned `gaps` expose content shortages instead of silently replacing primary-market slots with secondary stories. Review fit for each surface; a three-card homepage cannot express every percentage exactly. Do not hide a backlog gap by generating thin articles.

`marketInstructions()` supplies the server AI's priority context without numeric weights. Explicit visitor location takes precedence when relevant, using verified knowledge. Generic questions receive no forced geographic mention. Configured identity never supplies licensing or underwriting facts. Test actual outgoing provider instructions plus EN/ES answers, explicit secondary locations, location-neutral questions and failure handoff. Prompt tests alone do not prove every model answer.

## Article image contract

Optional `content.articles` records describe governed article metadata; this does not create a complete blog engine in the starter. When a site has a blog, map every published article into this collection or an equivalent validated CMS/frontmatter manifest. A missing collection must never be interpreted as proof that an existing blog has no image issues.

Each record: `id`, localized `title`, `topic` slug, `marketId` (configured ID or null), and `featured`:

- `src`, localized descriptive `alt`, true `width`/`height`, `context` equal to article topic, `placeholder:false`.
- `provenance`: `method` (generated, owned, licensed, inherited), `source` (rights/prompt/source record, never a secret or signed URL), `reviewed:true` only after inspecting the image and its subject fit.
- `responsive`: at least two distinct WebP/AVIF widths with `src`, `width`, `height`; include the full featured source and use consistent aspect ratios. Re-encode for actual card/article usage and inspect byte sizes. Do not merely rename a file extension.
- `social`: image `src`, real `width`/`height`, matching topic `context`. Usually produce a contextual 1200×630 JPEG for reliable previews; inspect crops and the served metadata.

The configuration validator enforces completeness, paths, declared dimensions, modern format suffixes, unique widths, reviewed provenance, contextual agreement and absence of declared placeholders. It **cannot** prove file existence, visual relevance, actual dimensions, rights, optimization or an image's declared content. Add build checks against the real media files and perform browser/image inspection. The reference implementation checks a complete per-article provenance manifest during prebuild and tests served featured/social assets.

Never use a generic brand/logo card as an article's production featured image. Keep tasteful, relevant existing imagery when suitable. Use legally usable new assets or the available image generation workflow. Generated illustrations are not verified photos of a specific listing, client or neighborhood; describe and label them accurately. Do not infer an inherited asset's original creator or license when the repository does not establish it.

Build an inventory of every article, no-image fallbacks, broken declared assets, resolution, duplicate hashes, subject fit, mobile crop, alt and social context. Shared images across an actual translation/topic pair may be intentional; unrelated articles sharing a filler image are not. Report those cases separately. Inspect image contact sheets and representative full-size images. Test card aspect ratio, intrinsic dimensions, layout stability, srcset/sizes, mobile loading, meaningful alt, image failures and article-specific Open Graph/Twitter assets in raw HTML and on the hosted domain.

## Proven source and acceptance

This rule comes from the September 9, 2026 correction published as deployment `6aa1e715d7ecd956282c1999`, source `08d0367986ceff74888f4cb2afdbf650aa4fb001`. The reference had a Jacksonville-heavy archive but Alabama-led discovery. Its owner approved a site-specific 40/30/30 geographic promotion strategy. Those percentages are not a template default. The release replaced 54 article-page fallbacks and verified all 186 canonical pages plus live mobile, AI, images, videos and inbox delivery.

For future corrections, record the before inventory, actual configured strategy, explicit promotion sample, image provenance, targeted tests, immutable candidate, prior rollback and real-domain verification. Do not alter working lead transport, measurement, privacy or AI recovery to correct editorial hierarchy. When adding a new route archetype, verify its theme classification and actual heading contrast; the reference's first local-hub draft inherited a legacy dark heading before acceptance caught and corrected it.
