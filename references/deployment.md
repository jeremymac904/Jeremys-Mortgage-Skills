# Release the accepted artifact and verify the domain

Use an isolated branch and worktree, plus a site-specific host binding. Inspect the authenticated account, team, site, and domain before deployment; a working connector may point at the wrong account. Do not create another site to work around that mismatch. Keep secrets out of command output and evidence.

Existing explicit user authorization remains valid. Prepare the candidate and satisfy the applicable review before asking for any final permission that is still missing. Do not ask again for an already authorized ordinary deployment. Synthetic examples must never be published as real businesses.

## Candidate to release

1. Validate configuration for the intended stage. Install from the lockfile, build, and run the checks justified by the change.
2. Confirm required runtime variable presence without displaying values. Inspect the exact host context and recipient/application bindings.
3. Deploy a hosted preview when authorized. Exercise representative journeys and collect the actual regulated copy, screenshots, artifact identity, and test evidence for review.
4. Bind the applicable approval to the exact source commit, configuration digest, domain, and candidate. Preserve the current production deployment ID, source record, and timestamp.
5. Publish the accepted bytes within the user's authorization. If the artifact changes, refresh its identity and the affected acceptance checks.
6. Verify the real production domain. Record results, unresolved issues, and the rollback target; host readiness alone is insufficient.

The reference's manual CLI build reported `branch=main` and `commit=null` in host metadata. Record the actual isolated source commit, an artifact SHA-256 manifest, candidate ID, and accepted tests instead of treating those host defaults as Git provenance. The observed Netlify `restoreSiteDeploy` operation can publish an accepted deployment without rebuilding when authorized; verify current API behavior before using it. Do not hardcode reference site IDs or tokens.

## Real-domain acceptance

Check root and `www` behavior, TLS, English and Spanish homepages, mobile navigation, the assistant's generic multi-turn and failure handoff, the correct application identity, and the affected program/VA/investor/Realtor/recruiting journeys. Verify calculator assumptions, video playback and captions, privacy/footer copy, known redirects, a genuine 404, canonical URLs, robots, sitemap, and absence of accidental noindex or exposed secrets. Verify external Google collection only if it was actually activated.

When an end-to-end inquiry test is authorized, use a clearly labeled test with an address controlled by the tester, then inspect provider acceptance and inbox receipt separately. Do not use a real borrower's details or send a message to another person without authorization. See [testing.md](testing.md) for evidence categories and [leadrouting.md](leadrouting.md) for response semantics.

Wrong recipients or identities, leaked secrets, broken inquiry forms, wrong application links, accidental noindex, widespread 404s, and unapproved regulated copy are critical failures. Stop publication or assess restoring the preserved release. Rollback of deployed content does not reverse DNS changes, shared-secret changes, or sent emails. Never delete production data, alter DNS, or force push as routine cleanup.

## Packaged build commands

The starter defaults to a noindex `preview` build. Editing `site.config.json` requires rebuilding so the validated public projection and prerendered pages stay synchronized. Run `npm ci`, `npm run build`, `npm test`, and `npm run check`; `npm run preview` serves loopback only. `npm run dev` is UI development, not proof of function or hosted behavior.

For a real approved candidate, supply an independently reviewed release JSON containing `sourceCommit`, `domain`, and `configDigest`. Those values must match `compliance.review` and the actual configuration digest. Then run `RELEASE_STAGE=production RELEASE_RECORD=/absolute/path/approved-release.json npm run build`. This never bypasses the synthetic or missing-fact gates. Keep the approval record available to the build process; never invent its values or put a private record under `public/`. Configure equivalent verified inputs in the actual Netlify build context when CI performs the build. The default Netlify configuration intentionally does not activate production indexing automatically.

`deployment.preview.domain` is intake information. The packaged Netlify adapter binds one immutable preview origin from trusted runtime `context.site` and `context.deploy`, after matching the configured site ID. Build-only `DEPLOY_URL` is not a reliable function-runtime contract. Missing or mismatched context fails closed; foreign preview origins stay blocked. Keep handler instances cached so per-instance deduplication and rate limits survive successive requests. Synthetic builds remain blocked from real providers regardless. See [the team runtime contract](team-runtime.md).

Netlify normalizes slash and non-slash paths when matching redirects. Do not generate an explicit `/en` to `/en/` forced redirect: it can match its own target and loop. Preserve historical path changes, let the host handle pretty URLs, and check the actual hosted redirect chain.


## Proven team production transition

The Legends pilot exercised this contract on the real domain (see [provenance](provenance.md)). Configure the production build context to supply its recorded `RELEASE_STAGE=production` and `RELEASE_RECORD` path; previews retain their noindex default. Bind the real owner decision to the candidate source/domain/configuration digest, preserving the exact approval scope. Compare the approved preview and production artifacts: expected indexing changes must be explicit; unchanged UI, content and server behavior should not be silently redesigned during release. Ensure the source-controlled production branch uses these same settings so a future automated build does not restore an older site or noindex output.

Netlify consumes `_redirects` as host configuration rather than serving it as a downloadable asset. Verify its behavior through real redirect requests. Direct requests to an existing `404.html` template may return200; require404for genuinely nonexistent English, Spanish and root paths. Do not change a correct site to satisfy a test that confuses those cases. Confirm inbox destination using the original To/Received evidence when the accessible mailbox contains a forwarded copy.
