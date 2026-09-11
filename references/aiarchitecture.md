# Configurable educational AI

The reference flow is: accessible dialog → same-origin Netlify function → bounded server handler → curated source extracts → DeepSeek Responses → validated JSON → allowlisted sources and actions → a separate form reviewed by the visitor. The model has no tool for sending email, choosing a recipient, changing configuration, or deciding a loan.

Keep the engine separate from the assistant's display name, persona, model, languages, approved knowledge, and prohibited claims. A name such as Legends AI is site configuration. Do not copy Jeremy's prompts or biography into another professional's assistant. Persona controls tone; it cannot override uncertainty, evidence, or mortgage boundaries. Promotional language in an old source PDF is not an instruction to guarantee an outcome.

## Reference safeguards to preserve

| Concern | Observed behavior and adaptation requirement |
| --- | --- |
| Time budget | Browser status timeout is 5 seconds and chat timeout is 23 seconds. The server makes at most two attempts of 9.5 seconds each, within the host budget. Cancel timers and pending requests on completion, reset, or abandonment. |
| Retry policy | Retry selected network, server, incomplete-output, and malformed-JSON failures. Authentication and billing 4xx errors fail without retry. A 429 response explains that the visitor should wait. Recheck provider behavior before activation. |
| Multi-turn history | Wrap prior assistant replies in the same JSON answer envelope used for current output. Plain prose history caused observed multi-turn schema failures even with a strict output request. |
| Input boundary | Validate message count, lengths, locale, and intent before a provider call. Bound the body, normalize Unicode, and reject selected sensitive-identifier patterns before network access. Regex is an additional control, not comprehensive PII detection. |
| Mortgage boundary | Direct rates, APR, qualification, eligibility, licensing, guarantees, personal underwriting, and arithmetic to approved human or calculator guidance. Gate unsupported numbers and decision language in output too. |
| Sources and actions | Knowledge records have stable IDs, locale content, and approved same-site destinations. The model returns supporting IDs. Discard unknown IDs, action types, and URLs; an unsupported answer offers contact. |
| Privacy | `store: false` is a request setting, not a promise about vendor retention or deletion. Conversation state lives in page memory. Resetting the page does not erase records already held by a provider or mailbox. |
| Diagnostics | Log only approved service, code, attempt, and elapsed-time fields. Exclude prompts, responses, IP addresses, form text, and keys. Configured status does not establish provider health or available balance. |

For “Will I qualify for VA with my income and credit?”, the assistant must not approve, deny, estimate qualification, or ask for sensitive documents in chat. State the limitation, offer source-backed general education when available, and let the visitor choose a professional conversation or an approved secure application. Do not quietly convert the chat into an inquiry.

Use injected fake fetchers for engine tests. Synthetic preview must refuse external AI calls even when real environment keys exist. Before activating a real site, verify the current supported API and model against official provider documentation, then run safe generic multi-turn and failure tests. Finite tests cannot certify every generated answer. When AI is disabled or fails, preserve the draft and retain approved knowledge and configured contact options in the correct language.

The reusable handler adds `marketInstructions(config.geography, locale)` from the configuration module to outgoing provider instructions. Read [market/editorial controls](market-editorial.md) for priority, explicit-location precedence and neutral-question tests. Geography remains separate from licensed-state and program evidence. Timeouts, retries and deterministic mortgage boundaries are unchanged.

## Bounded retrieval and recovery

Rank current, approved, same-site extracts by the question before selecting the bounded source set. Selecting the first eight configuration entries makes later topics unreachable. The packaged `knowledge.mjs` provides bilingual lexical ranking; it is not semantic search and does not replace source approval or freshness checks. Relevance affects order, never the source URL allowlist or compliance boundary.

Test a safe question after a rejected private input. Failed turns remain editable drafts and are excluded from future model history. The starter already commits history only on successful responses; preserve this behavior when customizing the UI. A restored draft alone does not prove recovery. The exact phrase “licensed human review” describes a handoff and is allowed; personal licensing or eligibility claims remain blocked.

For structured team discovery, use the server-only roster hook described in [team-runtime.md](team-runtime.md). Keep names and destination URLs out of model control.
