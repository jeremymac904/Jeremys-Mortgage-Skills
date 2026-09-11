# Server-authoritative inquiry routing

The reference `/api/leads` handler returns HTTP 202 with `{ "accepted": true, "reference": "<request UUID>" }` only after Resend returns a successful 2xx response and a nonempty email ID. The client checks the matching UUID. The reference does not return a `deliveryState` field; adding that requirement to a replacement client breaks compatibility. Provider acknowledgement and actual inbox placement are separate facts.

## Configuration and selection

Keep recipient rules in private server configuration. Every destination must appear in an explicit allowlist. Rules select from bounded topics, enabled locales, and declared professional IDs. Consumer, VA/investor, Realtor, recruiting, general team, and assistant handoff inquiries may have separate approved destinations.

The packaged resolver uses the matching rule with the most specified selectors among `topic`, `locale`, and `professionalId`. Equally specific overlapping rules are rejected. In team mode, every member needs an explicit default rule covering that member across topics and locales. A selected professional must never fall back to a leader or a general route because their record is missing. A general team inquiry may use the separately approved team default.

The browser submits selectors, not a raw recipient address. The model cannot override the recipient or send a message. Do not fall back to Jeremy, another site, or a stale environment value. Validate the configuration before starting the handler; the resolver alone is not the complete schema or release gate.

## Request and acceptance

The reference request includes name, email, optional message, topic, locale, a bounded page value, a UUID, and a honeypot. Enforce the approved origin, content type and body bounds, field lengths, email/topic/locale validity, selected sensitive-identifier exclusions, and server limits. Use plain-text email, an approved sender, and visitor Reply-To; do not interpolate untrusted HTML. Consent to receive a service reply does not establish marketing or SMS permission.

For the same unchanged payload on the same page, reuse the attempt UUID. The provider idempotency key includes the payload digest so multiple instances can deduplicate the same attempt. The extraction observed Resend's 24-hour idempotency period; reverify its current behavior for a new integration. Reloads, edits, expiration, and other providers do not imply global deduplication. The reference has no durable retry queue.

Pending state disables duplicate submission. Timeout or failure preserves the visitor's draft and offers approved call/email alternatives. Announce acceptance only after the actual matching response. A click, `mailto:` launch, request start, or model statement is not submission success. If a future architecture uses a durable queue, document and test that distinct acceptance contract instead of implying email delivery.

Synthetic runtime sends nothing, even when `lead.enabled` is true to exercise routing configuration. Use injected acceptance/failure fixtures locally. Production requires approved routing and sender records, a verified sender domain, the correct secret scope, and an authorized, clearly labeled end-to-end test with an address controlled by the tester. Confirm inbox readback separately; never use real borrower details.


Team notifications use the configured team brand when no individual is selected. A primary professional is not an implicit recipient or notification identity. The handler optionally accepts `options.consentVersion`: when configured, the submitted version must match exactly and the static version is included in the provider notification. Bind that option and the form label to the same reviewed consent revision; do not treat a version string as evidence of consent by itself.
