# Reusable component contracts

Reuse behavior and layout through configuration. The reference's `Footer`, `LeadForm` fallback email, `WebsiteVideo` paths, `Concierge` strings, knowledge, event namespace, and structured-data origin contain identity-specific data. They are not safe to copy wholesale or replace through a few global string substitutions.

## Page components

| Component | Reusable mechanics | Site-specific content and acceptance |
| --- | --- | --- |
| Header and mobile navigation | Sticky shell, semantic links, responsive collapse, disclosure state, Escape/navigation close, language switch | Configured brand, real routes, and application destination; keyboard use and 320 px fit |
| Hero and calls to action | Serif hierarchy, one clear primary action, useful secondary action, optional motion | Audience-specific copy and approved media; no inherited statistic, location, or guarantee; useful HTML without motion |
| Program, VA, investor, and first-buyer hubs | Topic cards and a path from education to questions to contact | Approved programs and source-backed content; no automatic state eligibility |
| Realtor partnerships and recruiting | Distinct audience sections and inquiry intents | Approved benefits, relationships, and compensation statements; no implied paid-referral arrangement |
| Roster and professional profile | Shared card pattern, explicit professional selector, individual application links | Each identity, license, asset, review, and route independently established; no leader fallback |
| Reviews | Original text, source/date/rating provenance; filters and search when useful | Omit an unpopulated production block. A local review fixture may show a clearly labeled empty state. Never fabricate quotes, stars, or clients; identify original language |
| Calculator | Local amortization, blank assumptions, input validation, accessible output, optional comparison/export | No default advertised rate; exclusions next to the result; keep financial inputs out of AI requests and analytics |
| Video | Native controls, `playsInline`, `preload="none"`, poster, caption track, and language | Approved assets only; verify playback and captions. Do not inherit HeyGen links or transcript UI |
| Assistant dialog | Native modal, focus restoration, draft preservation, abort/reset, explicit handoff | Configured persona and knowledge; no autonomous contact or lending decision |
| Inquiry form | Visible labels, pending lock, error alert, retained draft, acknowledged status, stable attempt ID | Server-owned recipient rules, current privacy notice, and wording that matches backend acceptance |
| Footer and privacy | Identity, useful navigation, company and licensing disclosures, legal/language links | Individual and company identifiers, applicable state copy, actual processing, and readable equivalent language versions |
| Routes, metadata, and 404 | A shared route manifest for HTML, canonical URLs, hreflang, sitemap, and redirects | Only real approved pages and translations; genuine HTTP 404 and noindex for unknown routes |

## Interface controls and states

| Control | Required behavior |
| --- | --- |
| Buttons, text links, and icon buttons | Correct element for action or navigation; useful name; visible hover/focus/disabled states; generous touch target. Decorative icons are hidden from assistive technology |
| Text, email, telephone, number, and textarea inputs | Visible labels, relevant type/autocomplete, required and invalid states, useful error text, preserved input, and safe length limits |
| Selects, radio groups, checkboxes, and toggles | State is explicit and keyboard-operable. Group related choices with a label. Do not preselect marketing consent or disguise it as a service requirement |
| Sliders | A label, units, keyboard steps, valid range, and an equivalent editable number field when precision matters. Synchronize both controls without inventing a starting rate |
| Goal switches and tabs | Expose the current choice. Use `aria-pressed` for toggle buttons, or the full keyboard/selection contract for actual tabs; do not mix the two patterns |
| Dropdowns and accordions | A labeled disclosure, correct expanded state, reachable contents, Escape behavior where appropriate, and no hover-only path |
| Search, filters, and pagination | Clear active filters, an announced result count, a useful empty state, and consistent keyboard focus after updates. Do not imply more records than actually exist |
| Dialogs and chat launchers | Named dialog, focus entry/containment/restoration, visible close and Escape, mobile fit, and no overlap with essential controls |
| Loading, error, empty, and success feedback | Announce the appropriate state without unnecessary focus jumps. Prevent duplicate requests while pending. Offer recovery on error. Success reflects the completed action or backend acknowledgement |
| Motion, media, and scene controls | Accessible play/pause/reset names and current state; reduced-motion handling; native media controls and fallback when enhanced scenes fail |

Do not add controls merely to demonstrate a checklist. Choose the components needed for the approved journey, then verify their real behavior with the configured copy, content, and viewport sizes. See [designsystem.md](designsystem.md), [accessibility.md](accessibility.md), and [testing.md](testing.md).
