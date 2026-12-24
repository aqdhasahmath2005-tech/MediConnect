# Task F — MediConnect technical documentation

## Technology baseline
- TypeScript / React 19.3 / React Native 0.88 (single Android/iOS codebase)
- Expo SDK 58 and Expo modules: SQLite, SecureStore, Crypto, Notifications, StatusBar, Linear Gradient
- `@noble/hashes` for PBKDF2-SHA256 local password hashing
- `@expo/vector-icons` Ionicons for familiar, platform-independent pictograms
- SQLite v1 schema: relational and indexed with actual foreign keys and check constraints

## Setup, build and verify
```bash
npm install
npx expo install --fix
npm run typecheck
npm run test
python scripts/test_database.py
npx expo start
```
The source ZIP intentionally excludes `node_modules`, an APK and an IPA. npm must be able to reach the package registry. Use Expo Go or the appropriate native toolchains; see the root README for EAS Android preview APK and iOS steps. For reproducible assessment results, record the exact installed package lockfile, device models, OS builds and EAS job IDs.

## Directory layout
```
App.tsx                     root providers, route switch, bottom tabs
src/context/AppContext.tsx  patient session, route history, UI invalidation
src/screens/Auth.tsx        login/register
src/screens/Home.tsx        dashboard, shortcuts, featured items
src/screens/Explore.tsx     doctor/service search and filters
src/screens/Bookings.tsx    active and history lists
src/screens/Details.tsx     provider, hospital, booking, cancellation and rescheduling
src/screens/Wellness.tsx    tips and promotion information
src/screens/Profile.tsx     account settings navigation
src/screens/UserFeatures.tsx profile editor, notes, inbox, FAQ, support
src/components/UI.tsx      design-system controls, cards, calendar/time picker
src/theme.ts               colour and radius tokens
src/types.ts               domain and navigation types
src/utils/validation.ts    pure, unit-tested patient/date/slot validators
src/services/security.ts   salted PBKDF2 and constant-time digest compare
src/services/reminders.ts  OS notification permission and local schedule/cancel
src/db/schema.sql          authoritative SQL DDL
src/db/schema.ts           generated JavaScript string for Expo bundler
src/db/seed.ts             fictional providers and services
src/db/database.ts         parameterised CRUD, auth, exclusive booking tx
```

## Database and transactions
The SQLite provider calls `initialiseDatabase` before screens load. This enables foreign keys, applies `CREATE TABLE IF NOT EXISTS`, populates demonstration catalogue records, and creates a demo account if absent. `users.contact` is unique and normalised. Bookings link to a patient, hospital, and either a doctor **or** a service, never both. Doctor, service and booking reads JOIN the existing hospital row to retrieve its name, city and address; those details are not duplicated into booking records. Partial indexes ensure that a doctor slot can only have one locally active booking and a patient cannot hold two active bookings at the same date/time. The internal `confirmed` status means active in the local SQLite workflow only; it does not mean a hospital has confirmed a reservation. Cancelled rows remain as audit-friendly history while freeing those slot constraints. All binding uses parameterised prepared statements (`?` placeholders) through `expo-sqlite`, reducing SQL injection risk. Booking creation, rescheduling and cancellation use `withExclusiveTransactionAsync` with transaction-bound queries to guarantee atomicity on the single local database.

A separate `schema.ts` exists because Metro does not natively import raw `.sql` strings. If editing the SQL, regenerate it using:
```bash
python - <<'PY'
from pathlib import Path
Path('src/db/schema.ts').write_text('export const schema = '+repr(Path('src/db/schema.sql').read_text())+';\n')
PY
```
Do not make divergent manual edits to both copies.

## Authentication flow
A new account validates the name, normalises email/Sri Lankan mobile, validates password complexity, generates a random 16-byte salt, and derives a password hash using PBKDF2-HMAC-SHA256 (100,000 iterations). Only derived hash and salt are stored in SQLite; the user ID is stored in `expo-secure-store` for app-session restoration. Login verifies the derived digest with a constant-time comparison function and uses a general error message. These are **prototype safeguards, not production authentication**: the account is neither verified nor managed by a central server; there is no MFA, reset route, rate limiting or stolen-device threat mitigation. The session is local, and unencrypted SQLite health notes are unsuitable for real clinical use.

## Booking logic
`createBooking` checks date/time validity, configured provider hours, consultation mode, availability and patient conflicts. The transaction inserts a locally saved booking and an inbox confirmation containing its linked hospital name and location, or rolls back. `rescheduleBooking` checks ownership and current status, verifies the replacement slot, then changes date/time in the existing row. `cancelBooking` enforces the state transition from locally active to cancelled. Both record an inbox message. Device reminders are scheduled afterward to avoid losing a booking when the OS denies notification permission. A successful reminder identifier is stored on the booking so it can be cancelled on a future reschedule/cancellation.

## Local reminders and inbox
The `notifications` database table is independent from system notifications: the inbox persists confirmation and promotion messages whether or not push permission exists. `expo-notifications` requests OS permission and schedules a best-effort reminder 24 hours ahead if possible, otherwise one hour ahead. Timing can be affected by the operating system. This is not remote push, SMS or real hospital messaging; the Android Expo Go restrictions on remote push do not affect the core local-inbox design.

## UX and business-rule validation
Forms use native `TextInput`s with explicit labels. Pure helpers in `validation.ts` test email/mobile formats, dates, doctor schedules and password complexity. Mutations independently validate on the data layer, preventing accidental bypass by screen code. Database `CHECK`, foreign-key and unique constraints provide a third defensive layer. Errors are surfaced via `Alert` with understandable messages; silent validation failures should be filed as bugs.

## Deployment, scaling and security roadmap
The app is a single-device teaching prototype. A real service must move accounts and schedule allocation to an authenticated backend; use verified identity with recovery and throttling; make bookings authoritative in a server transaction; apply role-based clinical access; use encryption at rest and in transit; implement consent, retention and deletion; audit sensitive actions; obtain a real partner-provider integration; validate notifications against server state; add payment if required; carry out clinical, security, accessibility and privacy reviews. Expose no database admin credentials or personal health records in a client app. Centralised availability and real provider confirmation are mandatory before describing the app as a genuine booking platform.

## Test coverage
The project provides six Node pure-helper tests and six SQLite integrity tests with recorded PASS outputs. The assessment test plan lists 30 native manual cases for Android and iOS; **they have not yet been executed or recorded** in this environment. Source correctness, deployment performance, reminder behaviour and appearance cannot be guaranteed without device checks. Update the test sheet with genuine observed outcomes and screenshots.

## References
- Expo (2026) `expo-sqlite`: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/
- Expo (2026) `expo-notifications`: https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
- Expo (2026) `expo-secure-store`: https://docs.expo.dev/versions/v58.0.0/sdk/securestore/
- React Native (2026) documentation: https://reactnative.dev/


## Version 1.1 engineering notes
- **`src/screens/Storage.tsx`**: local database diagnostic and patient-owned record counts. `inspectStorage()` performs a fixed allowlist of table count queries, `PRAGMA integrity_check` and `PRAGMA foreign_key_check`. Table identifiers are not accepted from untrusted input.
- **`src/db/database.ts`**: transaction-safe booking writes, profile/notes and support persistence. New `listSupportTickets()` and `deleteLocalAccount()` APIs. The latter uses a single SQLite exclusive transaction and foreign-key cascades.
- **`src/services/reminders.ts`**: existing scheduled reminders and new `notifyAfterAction()`. Immediate notification requests use `trigger: null`; permission denial does not cancel a saved booking.
- **`scripts/test_database.py`**: 21 reproducible SQL checks, including a file-backed close/reopen persistence assertion and cascading user deletion. These execute Python SQLite, not Android SQLite.
- **`tests/validation.test.mjs`**: 15 Node validation tests. `scripts/audit_project.py` verifies source layout, image-free doctor cards, SQL source/runtime parity and EAS preview build settings.
- **Versioning:** the database name remains `mediconnect-v1.db` to preserve existing local records. The `app.json` package/bundle identifiers are intentionally unchanged for installation upgrade continuity; changing application ID makes a different app, with a separate sandbox.

### Commands
```powershell
# Run from MediConnect, the directory containing package.json
npm install
npx expo install --fix
npm run test
python scripts/test_database.py
python scripts/audit_project.py
npm run typecheck
npx expo start -c
```
APK: `npm install -g eas-cli; eas login; eas build --platform android --profile preview`. An IPA requires iOS-specific build credentials and an actual EAS iOS build. **No APK, IPA or OS installation was produced in the supplied ZIP.**

### Traceable verification and boundaries
The 15+21 automated checks can be reproduced without signing into a hosted backend. They do not substitute for runtime instrumentation or UI navigation on Android and iOS. The new storage screen reads device database values, but the terminal tests cannot prove that this exact app compiled or that Android notifications delivered. Test a release APK and iOS build separately and attach screenshots with model/OS/date metadata.

Security remains prototype-grade: patient identity is local, identifiers are not verified, and SQLite medical notes are not encrypted. Never store genuine health records in the assessment build. To make appointments real, create a secure central provider availability/booking service, verified identities and an auditable, policy-compliant clinical data design.
