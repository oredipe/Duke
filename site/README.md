# Pendoya website

Use the existing Grove website independently from the prototype portals. From the repository root with Node 26, run `npm ci`, `npm run build -w @duke/website` and `npx next start site --hostname 127.0.0.1 --port 3249`. This local review build keeps indexing off and returns 503 for submissions. Use fictional inputs only. The separate prototype at /website in apps/web still simulates sign-ups.

## Public informational preview

GitHub repository `oredipe/Duke` feeds Vercel project `pendoya-website`. The project root is `site`, build command is `npm run build:preview`, output directory is `out`, and routing is in `site/vercel.json`. To reproduce locally run `npm run build:preview -w @duke/website` from the repository root. Keep the generated output and credentials out of Git.

1. Give each commit a short subject describing the change. Push to `codex/staging` for a protected preview. Verify the preview is ready for the intended commit and check the test results.
2. With production approval, fast-forward `codex/website-production` to that tested commit. Check the Vercel production commit, HTTPS, favicon, notices and portal redirects. The separate Duke project uses `main` for production.
3. If a release fails, use Vercel rollback to the last known good website deployment and revert the affected change via a reviewed commit. Never force-push the release branch.

Public traffic is limited to the static website. The four portal hostnames redirect to protected staging routes. The demo is separate. Keep search indexing, signup, payment and booking disabled during preview.

## Future waitlist checklist (on hold)

- Review the privacy notice, terms, adult consent, operator details, retention and provider arrangements with Doova Labs Limited. Confirm Vercel plan eligibility and obtain launch approval.
- For a dynamic release, configure the website project with root directory site, access to source outside that directory, and the workspace build script. Keep previews protected. Leave the existing demo and staff apps separate.
- Run supabase/marketing/test.sql only on a disposable database with the waitlist migration applied. For production, review and apply only supabase/marketing/waitlist.sql to the intended Supabase project. Keep pendoya_marketing out of exposed schemas.
- Generate a private 32-byte random value encoded as hex. Store that string as WAITLIST_TOKEN in Vercel Production only. Insert one row with id true in pendoya_marketing.settings and token_hash equal to the SHA-256 digest of the UTF-8 string, as bytea. Only use the digest in SQL. Configure SUPABASE_PUBLISHABLE_KEY in Production. No service role key is required.
- Before accepting entries, arrange daily removal of records with consented_at older than 12 months. Remove verified withdrawals promptly and clear remaining entries when launch updates end. Verify inbound contact delivery and establish a sender before sending any updates.
- Preserve existing web, email and demo records. Review the privacy notice and restore the consent flow before enabling PENDOYA_WAITLIST=1 and PENDOYA_PUBLISH=1 only in Vercel Production for the approved release and rebuild. Verify HTTPS, www redirect, metadata and consent flow. Disable submissions by unsetting the flag and redeploying.
