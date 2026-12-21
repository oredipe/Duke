# Pendoya development database

[pendoya-dev](https://supabase.com/dashboard/project/zqgihlevwthjjyykpkbh) is the sole M1.2 test target. Production stays separate. No keys or passwords belong in source control. The SQL Editor workflow uses a signed-in dashboard session.

## Repeat the database checks

From the repository root, generate the rollback-only test transaction.

```sh
node scripts/identity-sql.mjs https://supabase.com/dashboard/project/zqgihlevwthjjyykpkbh test
```

Check the editor URL starts with the exact project URL above followed by /sql/ and the header says pendoya-dev. The generator validates its input but cannot inspect the eventual destination of pasted SQL. Execute the entire output together in that project's SQL Editor. Expect “M1.2 test passed”. The fixtures simulate database roles and session claims in a transaction. No emails are sent. Use only on the isolated fixture database.

The check and apply modes are for initial setup only and require an empty project. Migration 20261220000100 was applied manually via SQL Editor. Reconcile the verified schema with CLI migration history before any future CLI push. Do not replay the initial migration on this database.

## Remaining verification

M1.3 needs real development Auth sessions, server-side workspace routing and MFA checks. M1.4 needs the trusted write paths for consent, deletion and records, plus actual Storage upload tests. Database checks alone do not establish end-to-end API access or file content safety. Keep privileged credentials out of both apps.

## M1.3 development sign-in

The verified identity migration 20261220000200 was applied manually after M1.2 on pendoya-dev. Run supabase/tests/verified.sql and supabase/tests/identity.sql independently in the verified development SQL Editor. Each test creates its own fixtures and rolls back. The original identity-sql script's check and apply modes cover only the initial M1.2 migration.

Use the development publishable key in ignored apps/web/.env.local as PENDOYA_DEV_KEY and apps/mobile/.env.local as EXPO_PUBLIC_PENDOYA_DEV_KEY. The project URL is pinned in packages/domain/session.ts. The web app uses the development hostname 127.0.0.1 and port 3001. Expo web uses port 8084. Run the following from separate terminals at the root.

```sh
npm run dev:web -- --port 3001
npm run dev:mobile -- --web --port 8084
```

Visit /account on either server. These forms use real development Auth. Submitting signup, resend or recovery can send email. For email-free checks use npm test, /identity on web or /consumer on Expo. Keep the operational sample portals separate from verified account pages.

The three callback targets are http://127.0.0.1:3001/auth/callback, http://127.0.0.1:8084/account and duke://account. Open the latest link in the same browser or native development build that initiated it. The native scheme requires an installed development build. A missing verifier requires a fresh flow. The workspace picker reloads permissions from the database on selection. Only authorized backend operations may provision staff memberships or platform grants.

Before release, test real inbox delivery, recovery, authenticator setup and device storage. Replace process-local throttling with shared enforcement for deployed servers and review callback domains. No release is authorized here.
