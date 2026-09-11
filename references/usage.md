# Use the Skill in a Codex project

Point Codex to the current profile/configuration and the outcome you want. The agent should inspect those records first and ask only for missing blocking facts.

- “Use $mortgagewebsitebuilder to build a loan-officer website from `./site.json`.”
- “Use $mortgagewebsitebuilder to build a Legends team site from `./team.json`. Lead with the team and give each professional their own contact and application path.”
- “Use $mortgagewebsitebuilder to add an educational assistant using this site's approved persona, knowledge, and contact configuration.”
- “Use $mortgagewebsitebuilder to bring this mortgage site into our premium design family. Preserve its existing URLs and verified professional facts.”
- “Use $mortgagewebsitebuilder to prepare this site for launch using the current review and release records.”
- “Use $mortgagewebsitebuilder to configure Google measurement. Inspect existing properties first and keep collection disabled until configuration and consent are verified.”
- “Use $mortgagewebsitebuilder to audit this site's desktop/mobile controls, inquiry failure states, keyboard behavior, and source-identity isolation.”

## Make a local synthetic review build

From the Skill package directory, use the included sample as a fixture:

```sh
node scripts/config/validate.mjs examples/sampleloanofficer.json build
node scripts/scaffold.mjs --config examples/sampleloanofficer.json --out /tmp/harbor-review
cd /tmp/harbor-review
npm install
npm run build
npm run preview
```

Use `examples/sampleteam.json` for a team or `examples/samplepersonalbrand.json` for a personal brand. Use `npm ci` instead of `npm install` once an appropriate lockfile exists. Inspect the generated package's actual test and development commands; do not claim a command ran simply because it appears in documentation.

The React/Vite starter is a representative foundation with original abstract architecture and licensed packaged fonts. It is not a finished licensed website. Scaffolded private configuration lives in `site.config.json`; the public projection is `src/site.public.json`, and reusable modules are copied under `lib/config` and `lib/runtime`. Inspect the generated output and run stage-specific checks before adding real services. Synthetic examples use test identities and destinations, visible review labeling, noindex, and blocked external sending.

For an existing site, use the references selectively. Preserve its route/content contracts, approve its own assets and facts, and adapt components through configuration. Do not overwrite a production repository with the entire reference project.

## Installation and updates

The personal installation path is `~/.agents/skills/mortgagewebsitebuilder`. Automatic invocation is permitted by its metadata; explicit invocation with `$mortgagewebsitebuilder` is useful when intent should be clear. A running Codex session may need a new task or session to show updated catalog metadata; an explicit Skill path can be read immediately.

Keep the canonical package and installed copy in parity after updates. Core Node configuration validation and scaffolding require no additional plugin; browser, hosting, or connector capabilities depend on the target environment. See [provenance.md](provenance.md) for versioning and [testing.md](testing.md) for honest completion evidence.

Geography/content correction: “Use mortgagewebsitebuilder to correct this site's market hierarchy and blog imagery using its configured strategy. Preserve the design and working conversions.” Supply or point to approved weights; the Skill does not impose the reference site's mix.
