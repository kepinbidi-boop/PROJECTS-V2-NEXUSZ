# Nexus TAV

Nexus TAV is a learning platform for SMK students. The project currently keeps the original V2 learning experience intact while a separate V3 online shell adds account access and cloud progress.

## Branches
- `nexus-tav-v2.1-stability`: preserved stability/recovery baseline.
- `nexus-tav-v3-online`: V3 online staging work. Do not merge to `main` before release gates pass.

## Staging
https://nexus-tav-v3.nexus-tav-online.workers.dev/

The staging URL is deployed on a Cloudflare Worker. The current Worker is a pinned GitHub Raw proxy for staging; it must be converted to a Workers Static Assets bundle before production.

## Current architecture
- V2 learning application: `public/legacy/index.html`
- V3 account gateway: `public/index.html`
- Browser sync adapter: `public/online.js`
- Pure data helpers and tests: `public/online-core.js`, `tests/online-core.test.cjs`
- Supabase schema history: `supabase/migrations/`
- Cloudflare staging Worker: `cloudflare/worker.js`

## Development checks
Run the Node test suite:
```sh
node --test tests/online-core.test.cjs tests/recovery-production.test.cjs tests/recovery-load-regression.test.cjs
```

GitHub Actions workflow: `.github/workflows/nexus-online-ci.yml`.

## Current release gates
See:
- [V3 Online Plan](V3-ONLINE-PLAN.md)
- [Online Architecture](docs/ONLINE-ARCHITECTURE.md)
- [Auth Setup](docs/AUTH-SETUP.md)
- [V2 to V3 Migration](docs/MIGRATION-V2-TO-V3.md)
- [Release Checklist](docs/RELEASE-CHECKLIST.md)

Email sign-up is enabled but requires confirmation. Public registration needs a custom SMTP provider because Supabase's default SMTP only sends to organization-team addresses. The staging backend is not considered fully accepted until redirect URLs, SMTP, real signup/login, reload persistence, second-device sync, offline retry, backup/restore and security tests pass. XP is not tamper-proof, music/photo data is not yet migrated, and V2.1 remains the rollback source.
