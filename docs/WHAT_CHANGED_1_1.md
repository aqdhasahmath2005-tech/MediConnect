# MediConnect v1.1 - source upgrade from uploaded Professional No Doctor Images ZIP

- Added real **Profile > My data & storage** screen: SQLite record counts, `PRAGMA integrity_check` and `PRAGMA foreign_key_check`, refresh button, user totals and privacy warnings.
- Added **test phone notification** button, plus immediate OS local notification requests after booking, cancellation, reschedule and profile save. App never depends on OS notification delivery to persist records.
- Added local support ticket **history** and a two-confirmation **erase account and owned data** workflow. No server deletion claim.
- Kept **no doctor photos**: initials avatars only.
- Replaced old 6+6 tests with **15 Node validation tests and 21 SQL checks**, including file-backed SQLite reopen test; added dependency-free project packaging audit.
- Added new wireframe/UX rationale, build/test instructions, manual evidence capture template, rubric traceability, revised Task B/E/F documents and consolidated report draft.
- Kept existing DB file name and Android/iOS identifiers to avoid an accidental new app sandbox after installing upgrades.

**Cannot complete here:** `npm install` timed out (registry/tool access), so no fully resolved TypeScript check, Metro bundling, mobile emulation or installed APK/IPA testing. `npm run test`, Python SQLite tests and static source checks did run. The reports and checklist identify remaining real evidence, not fabricated PASS results.
