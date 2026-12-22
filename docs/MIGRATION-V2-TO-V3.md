# Nexus TAV V2 to V3 Migration Runbook

## Safety rule
Never migrate from the only copy of user data. Preserve the original raw LocalStorage value and every user-provided JSON backup.

## Source data
- LocalStorage: `nexus_tav_ultra_detail_v2`
- Music IndexedDB: `nexus_tav_music_library_v1`, object store `tracks`
- Backup formats from V2.1 and legacy 2026.08 must be detected and migrated with explicit version adapters.

## Steps
1. Export a raw V2 recovery file before touching the source.
2. Parse JSON and identify schema/version; reject unknown or malformed structures.
3. Validate each section and normalize only through a documented adapter.
4. Show the user an import preview: profile, XP, study time, progress, notes, practice history, achievements, music inventory.
5. Stage data to a temporary import structure; calculate counts and checksums.
6. Apply to the authenticated user's cloud account in one transaction, deduplicating event IDs where possible.
7. Read back from cloud and compare expected counts/totals.
8. Keep V2 local data until the user confirms the cloud account and restoration check.
9. Music files are separately backed up/imported; metadata migration alone does not prove media bytes survived.
10. Provide rollback by downloading the original backup and reverting to V2.1.

## Failure handling
- Any invalid section or transaction error aborts all writes.
- Keep import report with warnings and skipped fields.
- Never silently discard unknown data; report it for manual handling.
- A second import of the same backup must not duplicate XP or achievements.
