# Task B — System design and database design
**MediConnect | CSE5201 | Draft with diagrams, design rationale and normalised relational schema**

## 1. Scope and architecture
The system is a patient-facing prototype. A patient authenticates locally and interacts with doctors, hospitals, laboratory tests and check-up packages. Appointment confirmation, cancellation, rescheduling, notification inbox updates and notes are persisted in an on-device SQLite database. The Expo notifications adapter requests device permission and schedules a best-effort local reminder. There are **no real healthcare-provider APIs**; the catalogue is seeded fictional data. The app operates as a single-device demonstration, not a production multi-user reservation platform.

```mermaid
flowchart TB
  P[Patient] --> UI[React Native UI: 5 tabs + details]
  UI --> CTX[AppContext: session, navigation, refresh]
  CTX --> DATA[Database service: validation, CRUD, transactions]
  DATA <--> SQLITE[(Local SQLite: 8 tables)]
  CTX --> AUTH[SecureStore: local session ID]
  DATA --> NTF[Notification adapter]
  NTF --> OS[Android/iOS notification scheduler]
```

The eight business tables are `users`, `hospitals`, `doctors`, `services`, `bookings`, `medical_history`, `notifications`, and `support_tickets`.
Patient data is isolated by `user_id`, with cascading deletion of account-owned data. The app has a read-only Data & Storage diagnostics screen, which performs live record counts, a SQLite integrity check, and foreign-key check. It cannot certify cloud availability or cross-device synchronization.

## 2. Use-case diagram
```mermaid
flowchart LR
  actor([Patient])
  actor --> A[Register / login]
  actor --> B[Update patient profile]
  actor --> C[Search and filter doctors]
  actor --> D[View hospital and service information]
  actor --> E[Book appointment]
  actor --> F[Reschedule / cancel booking]
  actor --> G[Read booking history]
  actor --> H[View notifications and health tips]
  actor --> I[Manage medical notes]
  actor --> J[Read FAQs / create local support ticket]
  E --> K[Validate date and availability]
  F --> K
  E --> L[Write confirmation and schedule local reminder]
  F --> L
```

## 3. Class diagram
```mermaid
classDiagram
  class Patient {
    +String id
    +String full_name
    +String contact
    +String date_of_birth
    +String blood_group
  }
  class Hospital {
    +String id
    +String name
    +String city
    +String address
    +String phone
  }
  class Doctor {
    +String id
    +String specialty
    +Number fee_inperson
    +Number fee_online
    +String days
    +String slots
  }
  class MedicalService {
    +String id
    +String kind
    +Number price
    +String duration
  }
  class Booking {
    +String id
    +String appointment_date
    +String slot
    +String consultation_type
    +String status
    +Number price
  }
  class MedicalEntry {
    +String id
    +String title
    +String details
  }
  class InboxNotification {
    +String id
    +String kind
    +String body
  }
  class SupportTicket {
    +String id
    +String subject
    +String message
    +String status
  }
  Patient "1" --> "0..*" Booking : creates
  Patient "1" --> "0..*" MedicalEntry : owns
  Patient "1" --> "0..*" InboxNotification : receives
  Patient "1" --> "0..*" SupportTicket : saves locally
  Hospital "1" --> "0..*" Doctor : employs
  Hospital "1" --> "0..*" MedicalService : offers
  Doctor "0..1" --> "0..*" Booking : consulted
  MedicalService "0..1" --> "0..*" Booking : booked
```

## 4. Activity diagram — appointment booking
```mermaid
flowchart TD
  START([Patient opens provider]) --> TYPE{Doctor or service?}
  TYPE -->|Doctor| CONSULT[Choose online or in-person]
  TYPE -->|Service| INPERSON[Set in-person]
  CONSULT --> DATE[Choose day and time]
  INPERSON --> DATE
  DATE --> CHECK{Valid future slot and provider availability?}
  CHECK -->|No| ERROR[Show validation / unavailable message]
  ERROR --> DATE
  CHECK -->|Yes| TX[Begin exclusive SQLite transaction]
  TX --> CLASH{Doctor slot or patient slot already reserved?}
  CLASH -->|Yes| ROLLBACK[Roll back and show conflict]
  ROLLBACK --> DATE
  CLASH -->|No| INSERT[Insert booking and inbox confirmation]
  INSERT --> COMMIT[Commit transaction]
  COMMIT --> PERM{Device notification permission granted?}
  PERM -->|Yes| REMIND[Schedule best-effort local reminder]
  PERM -->|No| SKIP[Continue without device reminder]
  REMIND --> SUCCESS[Display appointment details]
  SKIP --> SUCCESS
  SUCCESS --> END([Finish])
```

## 5. Entity relationship diagram
```mermaid
erDiagram
 USERS ||--o{ BOOKINGS : owns
 USERS ||--o{ MEDICAL_HISTORY : creates
 USERS ||--o{ NOTIFICATIONS : receives
 USERS ||--o{ SUPPORT_TICKETS : writes
 HOSPITALS ||--o{ DOCTORS : lists
 HOSPITALS ||--o{ SERVICES : offers
 HOSPITALS ||--o{ BOOKINGS : hosts
 DOCTORS o|--o{ BOOKINGS : reserved_in
 SERVICES o|--o{ BOOKINGS : reserved_in
 USERS { text id PK text contact UK text full_name text password_hash text password_salt text date_of_birth }
 HOSPITALS { text id PK text name text city text address }
 DOCTORS { text id PK text hospital_id FK text specialty integer fee_inperson integer fee_online }
 SERVICES { text id PK text hospital_id FK text kind integer price }
 BOOKINGS { text id PK text user_id FK text doctor_id FK text service_id FK text hospital_id FK text appointment_date text slot text status }
 MEDICAL_HISTORY { text id PK text user_id FK text title text details }
 NOTIFICATIONS { text id PK text user_id FK text kind text body }
 SUPPORT_TICKETS { text id PK text user_id FK text subject text message }
```

## 6. Normalised relational schema (3NF)

`USERS(**id**, full_name, contact [UNIQUE], password_hash, password_salt, date_of_birth, gender, blood_group, created_at)`

`HOSPITALS(**id**, name, city, address, phone, description, hours)`

`DOCTORS(**id**, hospital_id [FK→HOSPITALS.id], name, specialty, qualification, experience, fee_inperson, fee_online, bio, rating, accent, days, slots)`

`SERVICES(**id**, hospital_id [FK→HOSPITALS.id], kind, name, description, price, duration, category)`

`BOOKINGS(**id**, user_id [FK→USERS.id], doctor_id [optional FK→DOCTORS.id], service_id [optional FK→SERVICES.id], hospital_id [FK→HOSPITALS.id], appointment_date, slot, consultation_type, price, status, created_at, updated_at, notification_id)`

`MEDICAL_HISTORY(**id**, user_id [FK→USERS.id], title, details, recorded_on)`

`NOTIFICATIONS(**id**, user_id [FK→USERS.id], title, body, kind, created_at, read_at)`

`SUPPORT_TICKETS(**id**, user_id [FK→USERS.id], subject, message, status, created_at)`

In each table, non-key attributes depend on the key and not on another non-key attribute. Doctor specialisation and fees live with the doctor, rather than being repeated in each booking. Hospital names are resolved through foreign keys instead of copied into patient bookings. The booking `price` is **intentionally a historical snapshot** of the amount quoted when the appointment was made; this avoids rewriting past bookings if a doctor's fee changes. The stored `hospital_id` provides a booking snapshot/foreign key even when the provider record changes; consistency with doctor/service hospital is explicitly verified by application logic on creation. The stored comma-separated `days` and `slots` are simplified catalogue schedule attributes and are not a fully normalised availability model. A production system should separate schedules and provider-specific generated slots into dedicated tables. Thus, the core transactional entities are normalised, with a deliberate schedule-data simplification for the prototype.

## 7. Integrity rules and validation
1. Email or Sri Lankan phone identifiers are normalised and unique. Passwords must pass length/complexity checks; records store salted PBKDF2 hashes, not plaintext.
2. Names are 2–70 characters. Optional dates of birth are checked for valid calendar values and a credible range.
3. Bookings require a valid future day/time in the next 30 days. Doctor bookings must fall within the doctor's stated working days and slots. In-person services cannot be booked on Sundays or outside service hours.
4. A booking row refers to **exactly one** doctor or service (`CHECK` constraint). `price` is non-negative; status and consultation mode are restricted enumerations.
5. Unique partial indexes prevent two confirmed patients claiming the same doctor and time, and prevent one patient reserving two active bookings at the same time. Cancelled appointments release the slot.
6. All booking creation, cancellation and reschedule operations use exclusive SQLite transactions. Foreign keys maintain referential integrity and child patient records are deleted on a cascading patient deletion.
7. Patient record reads and mutations always include their current `user_id` in SQL predicates to avoid cross-account access on a shared device.
8. Notifications schedule outside the booking transaction, because device permission failure should not undo an otherwise valid local booking.

## 8. Data flow and alternatives
The UI never directly constructs SQL. Data services expose `signUp`, `signIn`, `createBooking`, `rescheduleBooking`, `cancelBooking`, `listBookings`, `addMedical`, etc. Parameterised queries avoid string concatenation from user-supplied values. Search is performed client-side against a small fictional seeded catalogue, which is appropriate for this bounded prototype but not large hospital networks. For scalability, move provider search to indexed server queries, verify booking ownership server-side, centralise slot inventory, add online payment reconciliation, introduce audit trails and restrict health-data access. Multi-device synchronization, account verification, remote push messages and clinical integrations are **not** implemented.

## 9. Traceability
| Requirement | User flow | Implementation |
|---|---|---|
| Authentication + profile | Sign in, sign up, personal details | `Auth.tsx`, `UserFeatures.tsx`, `db/database.ts` |
| Browse specialists by city, availability | Explore > Doctors > filters | `Explore.tsx`, `DateAndTime` |
| Labs and health packages | Explore > Lab tests / Packages | `Explore.tsx`, `ServiceDetail` |
| Make and manage a booking | Doctor/Service > Book > Bookings | `Details.tsx`, `bookings` table |
| Appointment alerts | Booking confirmation > Notifications | `notifications` table, `services/reminders.ts` |
| Wellness, FAQ and support | Wellness and Profile | `Wellness.tsx`, `UserFeatures.tsx` |


## 8. Version 1.1 enhancements
- **Device evidence view:** `Profile > My data & storage` reads SQLite counts and `PRAGMA integrity_check` / `PRAGMA foreign_key_check`. It is a real database query, not a simulated counter.
- **Patient-controlled data deletion:** confirmation twice, cancel known scheduled reminders, then delete the local user; SQLite cascades to owned bookings, inbox items, notes and support tickets. Data in Android/iOS system backups is outside the app's direct control.
- **Local actionable notifications:** after a successful appointment save, reschedule or cancellation, call `notifyAfterAction()`. User denial or OS delivery failure must not revert the committed booking; in-app notifications are recorded separately.
- **Support ticket history:** local requests can be reviewed after app restart. No support network endpoint is implied.
- **Decision traceability:** `docs/EXCELLENT_CRITERIA_TRACEABILITY.md` links these features to rubric Tasks B–F.
