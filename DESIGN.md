# Pembelajaran AI — DESIGN.md

## Product and audience
Pembelajaran AI is an Indonesian-language learning workspace for SMA/SMK Class X, Kurikulum Merdeka Fase E, with a separate vocational foundation track for Teknik Audio Video (TAV). Primary use is mobile-first self-study, short practice sessions, revision, and teacher-aligned learning. Students may include minors, so privacy and data minimization are design constraints.

## Visual direction
A calm "electronics lab meets learning notebook" interface: deep navy workspace, cool cyan signal accent, quiet violet for focus, and emerald only for successful/verified states. Keep high contrast and avoid neon overload. Learning content should feel readable and tactile rather than like a gaming dashboard.

### Palette
- Lab Night: #07111F — main background
- Instrument Panel: #101E31 — cards and work surfaces
- Signal Cyan: #70B7FF — active links and primary learning actions
- Focus Violet: #8B7CFF — timers and concentration tools
- Verified Emerald: #75E0B3 — successful/verified learning states
- Muted Slate: #9BB0C9 — secondary text

## Typography
- Display/headlines: Outfit, with restraint and short headings
- Body and learning content: Plus Jakarta Sans, generous line-height
- Measurements/code: system monospace for formulas, values, and technical labels

## Layout and behavior
- Navigation names reflect student tasks: Home, Explore, General subjects, TAV, Semester 2, Summary, Games, Profile, Sources, Community.
- Dashboard prioritizes: today's goal, resume/recommended module, short focus action, subject groups, recent activity and achievement.
- Profile is a learning control center, not a social identity page: edit display name, class/attendance if locally needed, avatar, progress, notes, achievements, backup/export/reset.
- Community defaults to tag-private, exact search opt-in, friend-only presence, 1:1 text chat and friend-only XP sharing opt-in.
- Music is optional and should never interrupt lessons: local file/IndexedDB, direct audio URL, official YouTube embed with external fallback, local ambient Web Audio. Autoplay must not be assumed.
- Curriculum routes distinguish Semester 2 reinforcement, Fase E foundational TAV, and Fase F concentration content.

## Accessibility and responsive design
- Mobile-first at 320px width; no horizontal scroll for core screens.
- Buttons and inputs have visible focus, labels, and clear disabled states.
- Respect reduced-motion; animation must not carry essential meaning.
- Use clear empty/error/loading states with next actions.
- Keep learning content at readable 1.7–1.9 line height; technical diagrams and data tables must not overflow mobile.

## Trust and content
- No fake AI tutor or unverified claims. Disclose extraction-based summary and actual server-verified quiz features accurately.
- Label recommended Semester 2 order as a suggested learning path, not the school's official ATP.
- Use CP/ATP and SIBI references; note when a component detail depends on manufacturer datasheet.
- Don't publicly rank raw visits, logins, time-on-site, IQ, or "smartest student".
