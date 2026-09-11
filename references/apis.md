# Environment and service boundaries

| Service | When it is needed | Private/server configuration | Public configuration | Failure behavior |
| --- | --- | --- | --- | --- |
| DeepSeek | Optional educational assistant | `DEEPSEEK_API_KEY`; an explicit supported model and fixed approved endpoint | Assistant label and availability | Bounded failure with human handoff; no invented answer |
| Resend | Direct email inquiry form | `RESEND_API_KEY`, `LEADS_FROM_EMAIL`, and approved recipient routes | Public contact details, never the routing map | No accepted-success response without the provider's acknowledgement and ID |
| Netlify | Reference deployment host | Authentication outside the repository; verified site ID and function secret scopes | Approved public domain | Preserve the previous deploy and verify the real domain |
| GA4 | Optional measurement after configuration | No Measurement Protocol secret is needed for browser `gtag` | Verified site-specific measurement ID and implemented consent behavior | Disabled when incomplete or outside the permitted hostname |
| Search Console | Ownership and search reporting | Signed-in authorized owner; a verification token only when one is actually issued | Approved DNS or HTML verification record when needed | Record the specific ownership or authentication blocker |
| Media and application | Optional owned media; an application destination for an active production application CTA | No borrower-document upload is supplied by this site | Approved person-specific application URL and media/caption assets | Name the actual external provider and describe actual processing |

This reference does not require a CRM, Supabase, SMS gateway, GTM container, or Google Cloud project. Add one only when the requested capability and approved architecture require it. The native website videos were originally generated using HeyGen, but playback uses first-party assets and requires no HeyGen runtime API.

Use `.env.example` for variable names with empty values. Keep local environment files and host state out of source control. Private values must never use a `VITE_` prefix or enter a browser bundle. A presence check reports variable names and booleans only, without values or token prefixes. Do not copy the reference's environment files into a starter, fixture, or evidence report.

Production and preview are different host contexts. Verify the variables available to each active function scope; a variable set elsewhere in the hosting UI is not proof that the function receives it. Synthetic runtime must additionally block provider network calls, regardless of environment contents. Local tests use injected fetchers.

Provider models, endpoints, quotas, and tools change. The extraction evidence records DeepSeek `/responses` with `deepseek-v4-flash` as a verified September 2026 choice, not a permanent model requirement. Recheck official documentation before activation. Never allow visitor input to choose an endpoint or model that receives a private key. See [leadrouting.md](leadrouting.md) and [measurement.md](measurement.md) for acceptance details.

Build-only, nonsecret variables are `RELEASE_STAGE` (`preview` by default) and `RELEASE_RECORD` (path to the approved exact-release JSON for production). `PORT` selects a loopback preview port. These are separate from provider credentials. The supplied Netlify wrappers use the platform context's IP only as the input to a hashed, process-local limiter; they do not trust a forwarded client header. No globally distributed queue, rate limiter or monitoring service is implied.

Use `node scripts/environment.mjs <site.json>` for name-and-presence checks and `node scripts/scan.mjs --path <directory>` for the packaged credential-pattern scan. Pattern scanning supplements review of file provenance; it does not certify that arbitrary third-party files are secret-free.
