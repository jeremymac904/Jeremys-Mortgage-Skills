# Reusable server runtime contract

`runtime.mjs` imports the sibling `../config/config.mjs` validator/router. It exports `createLeadHandler(config, options)` and `createAIHandler(config, options)`, each returning an asynchronous Web `Request` → `Response` function. This is compatible with a Netlify function wrapper; the caller must supply a trusted platform client-key resolver for useful per-client throttling. The default anonymous limiter is conservative and process-local. Handler factories validate and snapshot config, so later mutation cannot redirect delivery.

Options: `env` (server env; defaults process.env), `fetcher` (production transport; defaults fetch), `mockTransport` (explicit test-only injected function), `allowedOrigins` (additional exact approved host origins), `getClientKey(request)` (trusted server integration only), `now()` (clock), `timeoutMs` (positive duration capped at 12s lead /9.5s AI), `onDiagnostic` (allowlisted data only). Synthetic config never invokes fetcher or exposes real env credentials. Its only provider-shaped calls use an explicitly injected mockTransport, on a loopback Request URL, with literal mock credentials. Request flags cannot activate sending. This injection is for deterministic local tests; never implement mockTransport using a real network provider.

POST requires exact approved Origin and JSON, bounded streamed body, validated fields and locale. GET returns boolean configured availability, not provider health. All responses are no-store JSON. Server-only keys: RESEND_API_KEY, LEADS_FROM_EMAIL, DEEPSEEK_API_KEY. No model, endpoint, sender or recipient comes from the request.

Lead body: `{name,email,message,topic,locale,requestId,website,page,professionalId?}`; UUIDv4, empty honeypot and supported route selectors required. Raw destination overrides are rejected. `resolveLead` determines the fixed allowed recipient. Plain-text Resend message uses visitor Reply-To. Provider 2xx with a nonempty ID is the sole path to HTTP202 `{accepted:true,reference:requestId}`. No deliveryState is required or returned. Duplicate same-ID/same-payload calls are coalesced in process; provider idempotency key also includes a SHA256 digest across instances. Changed content under a retained UUID gets 409. Failure permits retry; no durable local queue exists. Provider acceptance is not inbox receipt or human readback. Provider key retention is vendor-specific, not an indefinite duplicate guarantee.

AI body: `{locale,intent,messages:[{role:'user'|'assistant',content}],page?}`. Input/body/history limits apply. Sensitive data returns 422 before a provider call; rates, eligibility, underwriting, guarantees, licensing and arithmetic return deterministic localized human/calculator guidance. Approved dated same-site knowledge and configured identity/persona feed fixed DeepSeek /responses with configured model, strict JSON schema, store:false and JSON-encoded prior assistant envelopes. At most two bounded attempts; 429 does not retry, other 4xx does not retry. Invalid/incomplete output retries and then returns safe localized guidance. Output claims, numeric data, links or unsupported sources cannot escape as trusted advice. Response: `{answer,sources:[{id,title,url}],followups,action,video:null}`; errors use `{error:<bounded code>}`. Actions do not send inquiries. Regex gates are defense in depth, not comprehensive semantic or PII detection. store:false is not a vendor deletion guarantee.

`analytics.mjs` is browser-safe and imports no Node/server config. `createMeasurement(publicConfig,{pagePaths?})` returns `{safeEvent(name,context)}`. Context values are projected from explicit fixed enums/known configured IDs; URLs with query/fragment do not pass as labels. Additional pagePaths must be code/config-owned public path→category mappings, never form/request values. Unknown fields are discarded. `acceptedInquiry(response,expectedId)` checks the exact HTTP202/body acknowledgment contract; it never emits the ID. No external analytics adapter, SDK, storage or cookies are activated here. Vendor setup, consent, automatic URL/referrer sanitation and network-payload review remain separate.

Tests are written before implementation and use only injected fake transports. No secrets, actual provider calls, site publication or repository changes outside this runtime directory are authorized.

## Source trace and executed verification

Read-only implementation references: Jeremy `server/leads.mjs` (origin/body/PII guards, fixed Resend endpoint, provider acknowledgment, digest idempotency); `server/concierge.mjs` (DeepSeek Responses schema, two-attempt budget, history envelope, conservative human/calculator and output gates); and the Skill's AI/routing/API/measurement references. This module introduces factories, config-driven identity/routing, immutable snapshots, explicit synthetic mock isolation, bounded streamed provider/request bodies, a timeout race even for transports ignoring AbortSignal, request coalescing and a browser-safe event projection. These changes are new reusable code, not inherited production verification.

Executed `npm test`: 13/13 meaningful acceptance tests pass, recorded in verification.txt. All transports are fake injected functions; tests never open a network port or call a provider. Acceptance includes source expiry, hostile output, body limits, Unicode PII, exact lead acknowledgment, concurrent/cross-instance idempotency and timeout cancellation. Independent reviewer acceptance and live provider activation remain outside this bounded subtask.

Integration example:

```js
import {createLeadHandler, createAIHandler} from './runtime/runtime.mjs';
import config from './site-config.json' with {type:'json'};
export const lead = createLeadHandler(config, {
  env: process.env,
  // Supply exact preview origins only when deliberately configured.
  allowedOrigins: [],
  getClientKey: request => trustedHostClientKey(request),
});
export const ai = createAIHandler(config, {env: process.env});
// Netlify wrapper: export default (request, context) => lead(request);
// Prefer a factory/adapter closure using context.ip, not raw client headers.
```

Validate the exact production config and candidate approval before enabling the actual host. `getClientKey` in this example is deliberately an integration placeholder, not an invented platform API. A simple wrapper can create the handler once with a trusted WeakMap request→context.ip resolver populated by the host wrapper. Never pass `mockTransport` in that deployed wrapper. Additional security/rate limiting can be enforced at the hosting edge; in-memory limits and dedupe do not replace a distributed service.
