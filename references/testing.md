# Risk-based acceptance and honest results

Choose checks based on what changed and what could fail. A copy adjustment needs its affected routes, layouts, and applicable review; routing or AI changes need boundary and failure tests. Run required checks once, then broaden or repeat only when new changes, failures, or unresolved concerns justify it. A test-count target is not a quality standard.

Before changing a deployed site, record the source commit, existing behavior, current production deployment, and rollback target. Keep one branch/worktree per ticket. Implementation completion requires another agent's review or acceptance-system evidence; a worker's assertion alone does not close a ticket.

## Acceptance layers

| Layer | Execute | What a pass establishes |
| --- | --- | --- |
| Local configuration | Validate exact JSON shape, selectors, URL rules, identity isolation, service settings, and intended stage. Run synthetic negative cases | The tested configuration obeys implemented rules; it does not verify licensing, rights, or live service ownership |
| Local engine | Use injected providers for inquiry acknowledgement, timeout, malformed response, duplicate attempt, unknown recipient/member, AI boundary, history envelope, and safe analytics projection cases | Deterministic behavior under the tested conditions; no proof of external delivery or every model response |
| Local UI/build | Build using the actual package commands. Check affected prerendered HTML, links, metadata, public/private separation, desktop/mobile states, and keyboard behavior | The candidate can build and the observed local states work; no proof of host-specific responses |
| Hosted preview | Verify the exact candidate on the target host, route status/redirects, images/fonts/video/captions, dialogs, inquiries with mocks or authorized test services, and no accidental external measurement | The tested candidate behaves correctly in that host context; no production-domain or Google receipt claim |
| Production | After authorized publication, check the real domain, exact identity/application/recipient bindings, live journeys, approved copy, redirects/404, indexability, and activated integrations | Observed results for this deployment and time; host readiness alone does not satisfy this layer |

## Minimum meaningful cases

- **Isolation:** Missing company NMLS or lead destination never loads old defaults. Unknown team members and ambiguous routes fail. No reference person's name, domain, mailbox, address, reviews, application, persona, or schema survives outside permitted provenance records.
- **Synthetic behavior:** All packaged synthetic modes build for review but fail production validation. Flipping the flag alone must not make test identifiers, `.invalid` URLs, missing evidence, or pending approval releasable. Runtime must block external AI/email even when real environment variables happen to exist. Verify noindex and visible labeling separately.
- **Inquiries:** Test idle, invalid, pending, accepted, rejected, timeout, and retry states. Success requires the implemented backend contract and matching attempt reference. Preserve drafts on failure. Distinguish provider acknowledgement from authorized inbox readback.
- **AI:** Test generic multi-turn dialogue, the VA/income/credit question, unsupported claims, sensitive inputs, unknown sources/actions, malformed output, provider failure, abort/reset, and human handoff. No model action sends a contact request.
- **Interface:** Inspect representative 390 px and 1536 px screens, plus 320 px, 200% zoom, long names, and Spanish where enabled. Exercise navigation, CTA, program cards, review empty/filter states, calculator, dialog, form, video, and footer. Check focus, announcements, contrast, reduced motion, and floating-control overlap.
- **Calculator:** Use independently calculated fixtures for zero interest, a normal entered scenario, invalid/negative input, down payment at or above price, and visible exclusions. Do not add a default advertised rate merely to make the screen look complete.
- **Routes and search:** Verify existing migration URLs, permanent redirects to real pages, genuine 404s, raw/hydrated metadata, canonical and translated routes, robots/sitemap, and supported schema vocabulary. A JSON parser does not validate a Schema.org type.
- **Measurement:** Test parameter allowlists and disabled states locally. If activated, inspect every actual network request and receipt in the correct property; reject unexpected form/chat/URL data. A local event or configured ID is not external receipt.

## Baseline and Skill evaluation

Run the same bounded scenario, input profile, and task scope before and after the Skill change. Preserve the baseline artifacts before authoring. Do not introduce intentional mistakes or alter a baseline after seeing the improved result. Record tool availability and environment limits so infrastructure differences are visible.

Score observable assertions: **PASS** when the required behavior was observed, **FAIL** when observed behavior violates it, **NOT RUN** when the check was not executed, and **BLOCKED** when a named dependency or environment prevented execution. A plausible implementation without execution is not a pass. A sandbox failure to start Chromium is not proof of an application defect, but it also supplies no visual or accessibility acceptance. Keep excluded/not-run cases visible when reporting any pass rate; state its denominator and do not use it as a universal quality score.

Report source/artifact identity, commands, results, representative screenshots where captured, external evidence where authorized, and material limitations. Never claim independent review, human approval, Google receipt, inbox delivery, legal compliance, or production completion from mocked tests. After a completed ticket, update the applicable status, backlog, changelog, decisions, and risk records required by the project.
