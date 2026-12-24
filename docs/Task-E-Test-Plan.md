# Task E — Test plan, data and application of the test plan
**Version 1.1 · CSE5201 · Evidence-based results record (updated 15 Dec 2026)**

## 1. Objectives and environment
Verify that the MediConnect prototype behaves correctly for registration/login, patient profiles, provider search, doctor/service booking, appointment lifecycle, local notifications, database integrity, usability and platform compatibility. Testing must cover positive, negative, boundary and state-transition conditions. The existing automated tests execute business-rule functions in Node.js and database constraints in an in-memory SQLite database. Native UI, accessibility and build checks must be executed on target devices after dependencies are installed.

**Execution record (15 Dec 2026):** fifteen validation unit tests passed under Node 22.16.0; twenty-one SQLite checks passed using Python's SQLite engine, including file-backed connection persistence and SQL integrity checks; the dependency-free packaging audit passed. **No mobile device or simulator test was performed in this environment**, and the app was not bundled or run there because online npm install and Android/iOS toolchains were unavailable. Blank statuses below deliberately do not claim unperformed testing.

## 2. Test data
| Data field | Valid | Invalid / boundary |
|---|---|---|
| Email | `patient@example.com` | `user @email.com`, `abc` |
| Sri Lankan mobile | `0712345678`, `+94712345678` | `07123`, `+44712345678` |
| Name | `Asha Perera` | `A` (too short), 71-character string |
| Password | `Valid1234` | `weak`, `onlyletters` |
| DOB | `1995-06-11`, `2024-02-29` | `2026-02-30`, `2070-01-01` |
| Consultation | `in-person`, `online` (doctor only) | online lab test |
| Booking slot | valid doctor day, `09:00` | past slot, outside schedule, occupied slot |
| Medical note | title `Annual check`, details `Sample record` | title <3 characters, empty details |
| Support | subject `Booking issue`, message >=15 chars | subject `Hi`, message `Short` |

## 3. Automated test cases — executed
**Status: 15/15 Node validation tests PASS, 21/21 Python SQLite checks PASS, 1 packaging audit PASS (15 Dec 2026).**

- `npm run test`: UT-01 through UT-15 cover Sri Lankan contact formats, email case normalisation, malformed contact rejection, human names, password boundaries, valid/invalid dates, scheduling, currency and date formatting.
- `python scripts/test_database.py`: DB-01 through DB-21 cover duplicate doctor/patient booking, provider XOR, invalid price/kind/status/rating, orphaned keys, account uniqueness, cancellation, reschedule collisions, local notes, inbox read state, ticket storage, schema reinitialisation, integrity checks, **file-backed SQLite close/reopen persistence**, and account cascade deletion.
- `python scripts/audit_project.py`: correct source structure, EAS APK preview profile, eight-table source/runtime SQL parity and absence of doctor portrait assets.

All actual terminal outputs are in `docs/Executed-Test-Results-2026-12-15.txt`. Native app launch, TypeScript dependency-resolution and Android/iOS notifications were NOT executed here; they remain manual tests.

## 4. Manual functional test cases — not yet executed
| ID | Steps | Expected result | Status | Evidence to capture |
|---|---|---|---|---|
| FT-01 | Sign in with a previously registered local account | Home displays that patient | NOT RUN | Login/home screenshot |
| FT-02 | Enter wrong password for local account | Clear non-disclosing error | NOT RUN | Alert screenshot |
| FT-03 | Register unique email + valid password | Account created and persisted | NOT RUN | Register screen and home |
| FT-04 | Re-register same email | Duplicate error | NOT RUN | Alert |
| FT-05 | Register valid Sri Lankan phone | Phone normalised; registration succeeds | NOT RUN | Screenshots |
| FT-06 | Register invalid phone | Validation error | NOT RUN | Validation alert |
| FT-07 | Logout, restart, sign back in | No access while signed out; saved local account remains | NOT RUN | Screenshots |
| FT-08 | Search `Cardiology` | Matching cardiologists only | NOT RUN | Explore filter |
| FT-09 | Select city `Kandy` | Only Kandy providers shown | NOT RUN | Filtered results |
| FT-10 | Toggle availability filter | Doctors with next-7-day slots appear | NOT RUN | Explore screen |
| FT-11 | Open doctor profile | Fees, hospital and schedule presented | NOT RUN | Doctor details |
| FT-12 | Choose online doctor visit | Online fee appears in summary | NOT RUN | Booking summary |
| FT-13 | Book future doctor slot | Confirmation reference and active booking | NOT RUN | Success and bookings |
| FT-14 | Attempt same doctor slot from a second local account | Error / slot disabled | NOT RUN | Booking conflict |
| FT-15 | Book lab test/package | Service fee and in-person mode | NOT RUN | Package booking |
| FT-16 | Attempt a past booking slot | Disabled / error; no saved booking | NOT RUN | Disabled slot |
| FT-17 | Book two appointments at identical time in same account | Second booking rejected | NOT RUN | Alert |
| FT-18 | Reschedule existing appointment | Date/time updated; previous slot free | NOT RUN | Before/after screenshots |
| FT-19 | Cancel confirmed appointment | Status cancelled; previous time available | NOT RUN | Cancelled details |
| FT-20 | View booking history | Cancelled/past bookings visible | NOT RUN | History tab |
| FT-21 | Deny notification permission, then book | Booking still succeeds; local inbox confirmation created | NOT RUN | Permission prompt/inbox |
| FT-22 | Allow permission for near-future slot | Local reminder scheduled if timing permits | NOT RUN | Notification screenshot |
| FT-23 | Change name, birth date, blood group | Profile persists after restart | NOT RUN | Profile screenshots |
| FT-24 | Add and delete fictional medical note | Row created/deleted locally | NOT RUN | Medical notes |
| FT-25 | Search FAQ / open answer | Correct FAQ content appears | NOT RUN | FAQ screenshot |
| FT-26 | Save support request | Local-only success notice | NOT RUN | Support screenshot |
| FT-27 | Rotate/change text size and use screen reader | Layout usable, readable buttons and labels | NOT RUN | Accessibility notes |
| FT-28 | Navigate on small Android device | No clipped actions or inaccessible fields | NOT RUN | Device screenshot |
| FT-29 | Run on iPhone or simulator | Major flows and safe areas work | NOT RUN | iOS screenshot |
| FT-30 | Build preview Android APK and iOS IPA | Successful builds; installs and launches | NOT RUN | EAS build links/logs |

## 5. Testing technique and exit criteria
Boundary-value tests check name/password/date length and the requirement that an appointment be in the future. Negative tests challenge invalid credentials, duplicate users, incorrect schedule choices and concurrency. State-transition testing covers confirmed → cancelled and confirmed → rescheduled while maintaining uniqueness. Usability tests focus on understandable errors, visible fees, cancelled status, empty states and notification denial. Cross-platform tests should use at least one Android device/emulator and one iOS device/simulator; record screen dimensions, OS version and real observed results.

Before submission, complete all relevant manual cases, attach **real screenshots and logs**, and update the table to PASS/FAIL with execution dates. Any failures should be filed with steps, expected vs actual outcomes, severity and retest results. Never fabricate evidence. Suggested exit criteria: all core booking cases pass; no unresolved critical/major defects; persistence survives restart; Android and iOS build/install works; accessibility blockers are addressed; privacy limitations are explicitly stated.

## 6. Known limitations requiring testing or future work
- No shared hospital backend and no remotely verifiable booking confirmation.
- No email OTP/SMS verification, server-side rate limiting, or password reset.
- Local SQLite data is not encrypted at rest, so only fictional demo information should be used.
- Reminders are local best-effort and may be delayed or suppressed by OS policies.
- No online video call provider, payment gateway, healthcare-grade consent/audit system or live staff support.
- Limited native UI testing performed so far; screen reader, actual iOS device and release builds need evidence.


## 7. Additional manual acceptance cases for version 1.1 — NOT RUN
| ID | Steps | Expected outcome | Status | Proof |
|---|---|---|---|---|
| FT-31 | Open Profile > My data & storage | SQLite integrity, foreign-key check, 8 table counts | NOT RUN | Real device screenshot |
| FT-32 | Book then refresh data counts | Booking/user count changes | NOT RUN | Before/after counts |
| FT-33 | Fully close, reboot device, relaunch app | Same local profile/booking records remain | NOT RUN | Screenshots with timestamps |
| FT-34 | Tap Test phone notification with permission | Local OS notification requested | NOT RUN | Android/iOS notification panel |
| FT-35 | Save, cancel and reschedule | In-app inbox and native immediate notification (if allowed) | NOT RUN | Device notification screenshots |
| FT-36 | Save support request then relaunch | Ticket appears in local history | NOT RUN | Support screen |
| FT-37 | Delete local account after double confirmation | Account-owned data erased and signed out | NOT RUN | Before/after UI and database counts |

For results, fill `docs/DEVICE_EVIDENCE_CAPTURE_TEMPLATE.md` with actual observations, devices, OS versions and screenshots. Source-code tests do not equal passing these scenarios.
