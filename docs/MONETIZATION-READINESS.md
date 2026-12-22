# Pembelajaran AI — Monetization Readiness

**Status:** Staging only • No ads are installed • Not ready for public monetization  
**Public brand:** Pembelajaran AI  
**Developer credit:** Narevv  
**YouTube channel label:** Winaxa (the exact channel URL has not yet been verified)

## 1. Current reality

The staging Worker serves the required legal/static routes and sets `X-Robots-Tag: noindex, nofollow` so the temporary `workers.dev` origin is not intended to appear in search results. When a production domain is chosen, the production Worker must remove that staging noindex header and publish correct canonical URLs, robots.txt, and sitemap.xml for the production hostname.

The website has a public brand, About page, draft Privacy Policy, Terms, and Editorial Policy. It now has subject-specific Wikimedia Commons visual lookup with creator/license attribution, a grouped source page, a timed sprint game, and a Music Studio with local ambient audio and official YouTube embeds.

These improvements do not make the site automatically eligible for advertising. The learning content, private quiz bank, source links, operator/contact details, user consent workflow, and production hosting still need review.

## 2. AdSense / advertising eligibility

Google's official eligibility guidance requires original, high-quality, useful content and easy navigation. Copying or scraping external material is not a substitute for original editorial value. Official reference: https://support.google.com/adsense/answer/9724 and https://support.google.com/adsense/answer/7299563

AdSense account holders must be at least 18. If the person managing the site is under 18, Google says a parent or legal guardian may apply using their own Google Account; payment is made to that adult if approved. Do not falsify an age or account identity. Official reference: https://support.google.com/adsense/answer/14230

This site should not apply yet. The current lesson pages need teacher review, stronger original explanations/examples, verified editions and sources, and a complete contact/privacy process.

## 3. Privacy and minors

The current Privacy Policy is a draft and intentionally states that the guardian-consent mechanism is not available. Indonesian Law No. 27 of 2022 Article 25 requires special processing for children's personal data and consent from a parent and/or guardian. The operator must be able to evidence consent and respond to data-subject requests. Official legal text: https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undangundang%20nomor%2027%20tahun%202022

Before public registration for students under 18:
- Implement a verifiable guardian-consent flow, retain an auditable consent record, provide a withdrawal route, and define the lawful basis and retention period.
- Publish a real privacy/contact email controlled by the operator.
- Explain all processors, technical data, browser storage, account/progress data, external image requests, and embedded video requests.
- If Google ads or analytics are later enabled, update the policy before deployment to include cookies, web beacons, IP addresses/identifiers, third-party ad networks, personalization, and opt-out options. Google Publisher Policies require these disclosures: https://support.google.com/adsense/answer/10502938 and https://support.google.com/adsense/answer/1348695
- Choose a certified consent management platform where required by the advertising program and applicable jurisdictions. Do not load advertising or analytics scripts before the relevant consent rules are configured.

## 4. Content and sources

The active cloud quiz bank contains 52 privately authored draft questions across 13 subjects. The question bank has not been reviewed by the relevant teachers and is not ready for formal assessment. Before monetization:
- Verify every module against current official curriculum documents and the actual textbook/module edition used.
- Add unique worked examples, clear explanations, diagrams, learning outcomes, and meaningful practice.
- Have subject teachers review factual correctness, distractors, difficulty, age appropriateness, and answer explanations.
- Display sources per subject and note edition, publication date, or access date when available.
- Provide a correction/report route and update log.

## 5. Visual licensing

The lesson page now searches Wikimedia Commons for each active subject/lesson and attempts to display files with commercial-compatible license metadata (Public Domain, CC0, CC BY or CC BY-SA). It displays author, license and a link to the file page. The Wikimedia API exposes file-page metadata through `imageinfo` and `extmetadata`: https://commons.wikimedia.org/wiki/Commons:Machine-readable_data

This metadata is community-maintained free text and may be incomplete or inaccurate. The application filter is a first pass, not a legal guarantee. A human review should verify the file page and each license before high-traffic commercial use; remove files with unclear rights or "do not use/index" notices. Preserve required attribution and comply with share-alike terms where applicable.

## 6. Music and media rights

The Music Studio uses user-owned local files, user-provided HTTPS audio URLs, the official YouTube player, and locally generated ambient sound. It does not upload user audio to the server. The YouTube player is kept visible and responsive. YouTube's embedded player requires a viewport of at least 200 × 200 px and recommends 480 × 270 px for 16:9: https://developers.google.com/youtube/iframe_api_reference

The YouTube Audio Library offers music and sound effects for creator videos; check the individual track attribution/licensing requirements in YouTube Studio: https://support.google.com/youtube/answer/3376882

Do not package, download, or rehost commercial music without permission. Do not assume that the ability to embed a song grants permission to distribute it or use it in promotional videos.

## 7. Product and technical launch gates

- [ ] Verify the official YouTube channel URL; link it from About/footer.
- [ ] Publish the real operator contact email and business/operator information.
- [ ] Implement verifiable parent/guardian consent and data deletion/withdrawal workflow.
- [ ] Review the 52 private draft questions with relevant teachers and expand each subject beyond four questions.
- [ ] Verify each curriculum/source edition and publish correction/update dates.
- [ ] Recheck each external image's creator/license and remove ambiguous results.
- [ ] Test dynamic image lookup under slow/offline connections and reduce API rate/load if needed.
- [ ] Configure custom SMTP, site URL/redirect allowlist, leaked-password protection and real account flows.
- [ ] Finish real-user quiz, two-device sync, offline/reconnect and restore acceptance testing.
- [ ] Set a production domain and replace the GitHub Raw proxy Worker with Workers Static Assets.
- [ ] Publish production robots/sitemap/canonical metadata after the domain is confirmed.
- [ ] Add a consent management flow; then add clearly labelled ads only after provider approval.
- [ ] Keep ads away from lesson answer controls and avoid layouts that imitate navigation or learning content.
- [ ] Run privacy, security, backup and rollback reviews before launch.

## 8. Revenue strategy (after readiness)

Do not make advertising the first product milestone. First demonstrate repeat student use and strong original content. Potential options after the compliance and trust gates are met include:
1. Ad-supported free learning, with clearly labelled and non-intrusive ads.
2. Optional premium features such as additional study packs, downloadable offline materials, or progress reports.
3. Clearly disclosed sponsorships with educational brands, only after conflict-of-interest and student privacy reviews.

No advertising or paid features have been enabled in the current staging build.
