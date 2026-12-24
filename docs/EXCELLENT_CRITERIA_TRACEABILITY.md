# MediConnect — Excellent rubric traceability | 15 December 2026

**Assessment:** CSE5201 WRIT1 MediConnect, Tasks A–F. This is an evidence-based feature map, not a claim that a university will award a particular mark. Excellent = 70–100 rubric band, not an automatic score.

| Task | Weight | Evidence already present | Remaining real-world evidence |
|---|---:|---|---|
| A: Compare development approaches | 10 | `Task-A-Comparison.md`; Native vs React Native/Expo vs Flutter vs Ionic, data and platform trade-offs; reference list. | Student must verify sources, explain technical rationale in own words. |
| B: UML / database design | 10 | `Task-B-System-Design.md`, `diagrams/{use-case,class,activity,er,architecture}.png/.svg`; 8-table normalised schema and constraints; storage integrity viewer. | Confirm diagrams and deployed code stay aligned. |
| C: UI/UX and wireframes | 20 | Premium indigo/mint UI, accessible labels and loading/empty states; six-screen wireframes and `storage-wireframe.svg`. | Actual Android/iOS UI screenshots, narrow/large font testing, user feedback. |
| D: Cross-platform app/database/validation | 40 | Expo + React Native app, SQLite persistence, 8 related tables, search, consultation modes, CRUD, reminders, email/phone login, testable validation, transaction-safe booking, delete-own-data. | Real Android + iOS runtime verification, `npm run typecheck` after dependency install, mobile screenshots. |
| E: Test plan, data and execution | 10 | 15 pure-logic Node tests, 21 Python SQLite integration checks, static packaging audit; `Task-E-Test-Plan.md`, `Executed-Test-Results-2026-12-15.txt`. | Execute and record 30+ manual cases with observed PASS/FAIL and screenshots, test notifications on device. |
| F: User and technical documentation | 10 | `Task-F-User-Guide.md`, `Task-F-Technical-Guide.md`, Windows run/build guide, README and architecture. | Document actual build IDs, installed OS versions and known issues after mobile tests. |

## Important scope boundaries
The provider directory is fictional and local; there is no provider API, video consultation provider, patient identity verification or cross-device booking coordination. Device-side SQLite is not encrypted at rest. Real health data must not be entered. The app is suitable for demonstrating course concepts, not real medical scheduling.

## Before final submission
1. Run `npm install`, `npm run typecheck`, `npm run test`, `python scripts/test_database.py` and `python scripts/audit_project.py` in VS Code.
2. Run app on real Android and iOS (physical device/simulator), capture authentic screens and test result dates.
3. Create a preview APK using EAS; install and verify. Prepare iOS IPA evidence where build credentials are available.
4. Record each manual test's device/OS, actual outcome and evidence. Do not mark NOT RUN as PASS.
5. Add real student ID to the report, check the word count, the Turnitin file naming convention, Harvard references and published deadline.
