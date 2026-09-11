# Per-site Google measurement

At extraction, Jeremy's deployed site had local allowlisted events and a verified Search Console Domain property. GA creation was paused at agreement acceptance. External GA deployment, a working measurement ID, received key events, and a GA–Search Console link were not production-proven. The packaged event projector is new code. It does not load a Google tag or inherit external acceptance from local event hooks. A future approved vendor adapter must implement and verify the activation steps below.

## Discover before creating

Inspect the signed-in account and existing GA4/GTM/Search Console properties, streams, IDs, sitemaps, key events, and links. Reuse a matching verified property. Do not create Google Cloud resources or a duplicate GTM container merely to install `gtag`. Account agreements and ownership permissions may require a specific human action. Record actual IDs, property identity, settings, and timestamps; never invent a production identifier.

## Construct safe events

Build a fresh object from an allowlist of actions and parameters. Suitable fields include a bounded page category, locale, approved intent/topic, known CTA placement, and a media ID from approved configuration. Never spread a DOM event, form object, API response, or URL object into analytics. Exclude query strings, fragments, unknown slugs, raw referrers, names, email addresses, phone numbers, property addresses, SSNs, income, credit, assets, banking data, documents, chat text, messages, tokens, and application data.

| Action | Shared event | Interpretation |
| --- | --- | --- |
| Correct application CTA | `application_click` | Candidate key event for application intent; not a completed application |
| Backend-acknowledged inquiry | `inquiry_accepted` | Candidate key event for accepted contact, with an approved topic such as `va`, `invest`, `realtor`, or `team` |
| Assistant to visitor-reviewed contact form | `concierge_handoff` | Business-defined intent if useful; opening a form does not establish a qualified borrower |
| Phone or email click | `phone_click`, `email_click` | Contact intent, not proof of a call or sent message |
| Assistant open/question/answer/failure | `concierge_*` | Operational interaction without chat text; not a conversion simply because it occurred |
| Calculator comparison/export | `scenario_compare`, `scenario_download` | Useful engagement without entered numbers; not a default conversion |
| Language and native video milestones | `language_select`, `video_start`, `video_complete` | Known locale/media ID; collect only meaningful milestones |

Do not enable form auto-capture or user-provided data. Disable or strictly validate enhanced measurement that may send outbound URLs, site-search terms, or form details. Keep advertising personalization and Google Signals off for this minimal setup unless a separately approved design calls for them.

## Consent and activation

Choose and implement actual consent behavior before loading the tag. A conservative basic opt-in design loads no Google tag before an affirmative choice. Rejection or withdrawal stops future collection; it does not justify a claim that past vendor records were deleted. Respect browser privacy signals according to the implemented decision. A cosmetic modal is not consent handling, and a configuration flag is not proof that Consent Mode works. The privacy notice must describe actual processing, cookies, and choices before activation.

Permit collection only on the approved production hostname with a verified ID and explicit activation. Keep preview and development off. Sanitize `page_location`, title, and referrer before tag initialization: automatic requests can leak raw URLs even when custom event parameters are safe. Disable automatic pageviews/history measurement when routing is handled manually, and construct fresh safe configuration on SPA route changes.

Inspect all actual network payloads, including automatic requests, then confirm receipt in the correct property's Realtime or DebugView. Local fixture tests cannot establish external property ownership, consent approval, or delivery. Browser `gtag` needs no private Measurement Protocol API secret. Recheck [GA4 pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views), [GA4 configuration](https://developers.google.com/analytics/devguides/collection/ga4/reference/config), and [Google consent guidance](https://developers.google.com/tag-platform/security/guides/consent) before activation.

Record event names, triggers, safe parameters, key-event decisions, IDs, code paths, disable controls, and received-event evidence. Search Console records should include canonical/sitemap status, ownership, link status, available index/exclusion data, manual actions/security, Core Web Vitals availability, and search dimensions. Unavailable data means unavailable, not zero. Link only matching GA and Search Console properties after permissions and current vendor support are confirmed.
