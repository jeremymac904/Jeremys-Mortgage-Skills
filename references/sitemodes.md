# Site modes

| Mode | Primary identity | Content and routing |
| --- | --- | --- |
| `personal` | One approved named professional and their personal brand | Personal authority, specialties, approved local content, application, and direct inquiry. Jeremy's facts apply only when his own verified configuration is explicitly supplied |
| `loan-officer` | One configured professional | That person's biography, NMLS, states, company, assets, reviews, application, assistant, and recipient, with no source-site fallback |
| `team` | An approved team brand | Team-first hero, collective education, roster, recruiting, Realtor partnerships, and team assistant. Each professional has their own identity, application, and routing record |

All three modes use the same engine. `personal` is not an alias that loads Jeremy's facts; the packaged personal example is synthetic. The current configuration contract requires exactly one professional in `personal` and `loan-officer` mode. Team mode supports a declared roster with a separately approved team contact destination.

In a team, unknown professional IDs fail rather than routing to the leader. Each member needs an explicit default recipient rule; more specific topic or locale rules may override it when unambiguous. Document precedence and test it. A shared brand does not establish shared licenses, testimonials, product coverage, or consent. Team wording must not suggest that every member offers every product in every state.

Future non-Legends properties need explicit business authorization and their own company/brand verification. No real roster is bundled. Change the identity and audience through governed configuration, not through copied biographies or broad text replacement in a production checkout. See [siteconfiguration.md](siteconfiguration.md) and [leadrouting.md](leadrouting.md).
