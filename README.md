# Pembelajaran AI

**Tagline:** Belajar sampai paham.  
**Dikembangkan oleh:** Narevv  
**Kanal YouTube:** Winaxa

Pembelajaran AI adalah platform belajar digital yang memadukan materi terstruktur, rujukan sumber, visual kontekstual, latihan, game edukasi, rangkuman, dan penyimpanan progres. Artificial Intelligence digunakan sebagai alat bantu pengembangan; fitur rangkuman yang ada saat ini masih bersifat ekstraktif dan bukan tutor AI generatif.

## Staging
https://nexus-tav-v3.nexus-tav-online.workers.dev/

Nama domain staging lama tetap digunakan sementara. Penggantian domain produksi dilakukan setelah domain baru dipilih.

## Branches
- `nexus-tav-v2.1-stability`: preserved stability/recovery baseline.
- `nexus-tav-v3-online`: V3 online staging work. Do not merge to `main` before release gates pass.

## Architecture
- V3 account gateway: `public/index.html`
- Legacy learning app: `public/legacy/index.html`
- Browser sync adapter: `public/online.js`
- Cloud quiz Edge Function: `supabase/functions/verified-quiz/`
- Supabase migrations: `supabase/migrations/`
- Cloudflare staging Worker: `cloudflare/worker.js`

Internal LocalStorage keys, backup format identifiers, database names, and migration history retain their legacy Nexus TAV identifiers to preserve existing users' progress and restore compatibility. The public brand is Pembelajaran AI.

## Public information pages
- `/about.html`
- `/privacy.html`
- `/terms.html`
- `/editorial.html`

These pages are a launch draft, not a legal opinion. The real contact email, final operator details, verified YouTube channel URL, parental-consent workflow, and advertising consent configuration must be completed before public launch.

## Current content and services
- Topic-aware visual references query Wikimedia Commons from the current subject/lesson title and show creator, license, and source attribution. Internal diagrams remain the offline fallback.
- The game center offers a seven-question untimed challenge and a 60-second sprint; game statistics do not directly award XP.
- Music playback supports user-owned local files, official YouTube embeds with a visible player, a locally generated ambient tone with volume control, and the YouTube Audio Library link. User music files remain in device IndexedDB and do not sync across devices.
- Educational quizzes and the game center do not award cloud XP directly. Cloud quiz XP is checked by the server.
- The current staging Worker still uses a pinned GitHub Raw proxy and must be moved to Workers Static Assets before production.

## Monetization gates
1. Read `docs/MONETIZATION-READINESS.md`; the staging site is not monetized and contains no advertising tags.
2. Have subject teachers review learning content, sources, and the private quiz bank.
2. Publish a real privacy contact route and final operator information.
3. Complete parental/guardian consent handling for under-18 learners.
4. Configure a privacy-aware ad consent flow before enabling advertising.
5. Apply for an ads program only through an eligible account and after original-content and policy review.
6. Complete real-account signup, reset, multi-device, offline, and restore tests.
7. Set a production domain, migrate hosting, verify backups, and test rollback.
8. Add verified contact details, official YouTube channel URL, production indexing/SEO files, and a privacy/consent management flow before ad scripts are loaded.

## Development checks
```sh
node --test tests/online-core.test.cjs tests/recovery-production.test.cjs tests/recovery-load-regression.test.cjs tests/verified-quiz-client.test.cjs
```
GitHub Actions workflow: `.github/workflows/nexus-online-ci.yml`.
