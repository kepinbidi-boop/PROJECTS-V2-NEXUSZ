# Pembelajaran AI V3 — Curriculum, UI and Music Enhancements

## Scope and preservation
- Implementation is isolated on `nexus-tav-v3-online`.
- Legacy V2 learning app remains embedded and existing LocalStorage progress is not reset.
- The new implementation is a supplemental module: `public/learning-enhancements.js`.
- Installer is called from `public/legacy/index.html` after the legacy app instance is created.

## Semester 2 learning modules (Class X SMK / Phase E)
New modules are in a separate `Semester 2 • Fase E` view, not overwriting first-semester subjects:
- Pendidikan Pancasila: constitutional foundations, rights/responsibilities, democratic participation.
- Bahasa Indonesia: negotiation, biography, poetry interpretation.
- English: procedure text, recount text, asking/giving opinions.
- Mathematics: linear equations/inequalities, linear functions, statistics/probability.
- History: source criticism, colonialism and social change, resistance/national movement.
- PABP: honesty/amanah, tolerance, digital ethics/tabayyun.
- Informatics: data/visualization, cyber safety, algorithms and AI literacy.
- Projek IPAS: problem framing, hypothesis, observations, data, solutions and evaluation.
- Dasar-dasar Teknik Elektronika Phase E reinforcement: assembly/production, soldering/desoldering, measuring instruments, analog/digital signal characteristics.

Each new subject includes lessons with summary, key points, example, common mistakes, practice prompt and a short quiz. Content is an educational learning sequence recommendation; semester order and coverage must be reconciled against the actual school ATP and teacher module.

## Phase mapping
- Phase E for class X SMK includes general foundational learning and Dasar-dasar Teknik Elektronika.
- Teknik Audio Video is a concentration/competency program in Phase F (classes XI–XII). Existing advanced audio/video and microprocessor/IoT modules are labelled as Phase F introductions, not misrepresented as Phase E core curriculum.
- The official CP reference pages define phase learning outcomes, not a universal school semester timetable. Some official pages currently mark sample ATP as under development. The school’s ATP and teacher instructions remain authoritative.
- Official references: https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/ ; Phase E Dasar-dasar Teknik Elektronika: https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/smk/dasar-dasar-teknik-elektronika/ ; Phase F Teknik Audio Video: https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/smk/teknik-audio-video/ ; SIBI: https://buku.kemdikbud.go.id/

## Electronics component encyclopedia
The encyclopedia now covers 24 classes of components:
1. Resistor
2. Potentiometer/trimpot
3. Ceramic capacitor
4. Electrolytic capacitor
5. Inductor
6. Rectifier diode
7. LED
8. Zener diode
9. BJT transistor
10. MOSFET
11. Voltage regulator IC
12. Operational amplifier
13. Relay
14. LDR and thermistor
15. Fuse
16. Transformer
17. Crystal/resonator
18. Speaker
19. Microphone
20. Switch
21. Connector
22. Photodiode
23. Optocoupler
24. Digital logic IC

Each entry explains function, main parameters, identification, basic testing, applications and safety notes. It is a first-stage reference rather than a substitute for a component datasheet. Pinout and ratings must be verified by exact manufacturer part number.

## UX/UI
- Dashboard redesigned into goal progress, learning metrics, recommendations, recent subjects and clear shortcuts.
- Profile view redesigned with compact learner metrics, progress map, editable profile fields, achievement list and backup controls.
- Profile editing is now a modal rather than browser prompt.
- Profile image uploads are resized/compressed to a 512 px maximum edge before local storage.
- Desktop and mobile navigation get direct access to Semester 2 and Community Beta.
- Mobile-friendly card grids and spacing have been added.

## Music
- Dashboard quick access to Music Studio and generated ambient audio.
- Local audio import supports common formats (MP3, M4A, AAC, WAV, OGG/OGA, Opus, FLAC, WebM when the browser supports decoding).
- A 40 MB per-file guard is applied to reduce local storage pressure.
- When browser MIME is empty, known file extensions are normalized to a suitable audio MIME.
- Selected local tracks remain in device IndexedDB. On page reload a saved track is reconstructed into a new object URL and shown in the mini-player, but it does not autoplay without a user gesture.
- Audio file blobs do not sync to the cloud. Browser codecs, Android WebView behaviour and local storage quotas still vary; real-device testing is required.

## Achievements and streak
- Previous streak badge was based on login streak, not completed learning.
- A local display metric now counts days with quiz events marked by the verified-quiz server result, using the Asia/Jakarta calendar day.
- It is labelled as recorded verified-quiz consistency, not an anti-cheat guarantee or public leaderboard. Browser-local learning logs can be edited; no server-authoritative streak ledger was added in this pass.

## QA and release notes
- CI syntax and legacy learning regression suites must pass before merge.
- Browser smoke test now covers mobile Semester 2 navigation, opening a Phase E math subject, opening the TAV encyclopedia, profile edit and local-audio IndexedDB reload restore.
- Full two-account social integration and mobile Android device playback still require acceptance tests.
- Community chat is still 5-second polling, not realtime Presence. Reports are stored but not staffed/moderated automatically.
- This remains staging, not a production launch. Public use by minors requires a guardian-consent workflow, moderation, deletion/retention controls and formal child-data/privacy assessment. The Worker must also move from the pinned GitHub Raw asset proxy to Workers Static Assets before production.
