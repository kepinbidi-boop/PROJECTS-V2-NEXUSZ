# Pembelajaran AI — UX-CONTRACT.md

## Core navigation
- Gateway handles account sign-in, recovery, cloud/local choice, and workspace loading.
- Learning iframe contains the actual curriculum and tools.
- Profile and backup remain available from desktop sidebar and mobile "More".
- Community is a separate route and requires an authenticated account; users can return to learning without losing session state.
- Semester 2 has its own navigation entry and search, but its progress shares the same learning workspace.

## State and feedback
- Every async action shows loading, success, or actionable failure text.
- Saving profile edits updates local learning state and rerenders profile/header.
- Cloud workspace conflict/recovery behavior remains owned by online.js and online-core.js; UI changes must not bypass it.
- Local photo, local music blobs, and object URLs are device-local and must not be described as cloud-synced.
- Audio play is started by user interaction. Browser autoplay can fail; the persistent player must remain visible and provide explicit play controls.

## Profile workflow
- Profile displays local/cloud workspace identity, study time, quiz count, focus sessions, note count, progress, and achievements.
- Display name/class/attendance editing uses a modal with validation.
- Avatar is compressed before LocalStorage to reduce browser quota risk.
- Backup/export and restore are visible; reset requires explicit confirmation and must not be triggered by incidental clicks.
- Verified streak must only be labeled server-verified when refreshed from the authenticated verified-quiz backend; otherwise label it as local activity.

## Community rules
- Friend tag is generated on first authenticated visit; discoverability is opt-in.
- Only exact tag lookup is allowed; don't expose email, birthday, IP, location, school/class or attendance.
- Friend request lifecycle: pending → accepted/declined/cancelled; only accepted friends may open a direct chat.
- Block/remove revoke future chat access. Reports are stored for review but are not an automated moderation system.
- Presence is friend-only and approximate, refreshed on a throttled heartbeat.
- Chat is text-only, 500 characters/message, limited server-side, and polls while open.
- Friend leaderboard only includes accepted friends who explicitly opt in; score source is server-authenticated quiz XP. No global child ranking or “smartest” claim.

## Curriculum
- General subject packages include Pancasila, Bahasa Indonesia, Bahasa Inggris, Matematika, Sejarah, PABP, PJOK, Informatika, and Projek IPAS.
- Semester 2 package is an enrichment/revision path; teachers' ATP determines exact sequence and assessment.
- TAV Fase E is foundational: workshop/safety, technical drawing, basic electricity/electronics, measurements, assembly, and instrument use.
- Audio-video specialization content must be marked as Fase F / XI–XII when appropriate.
- Component encyclopedia is introductory; pinout, tolerance, voltage, current, and safe test method must be checked against the exact manufacturer's datasheet.

## Release gate
- Do not claim production readiness before two-account social E2E tests, verified quiz summary deployment, security review, moderation/report workflow, child-data review/guardian consent where required, deletion/retention, email recovery/SMTP, production domain, static asset hosting, backup and rollback.
