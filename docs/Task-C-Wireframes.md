# Task C — UI and wireframe design

See **`wireframes.svg`** for a six-screen wireframe set. These are design-level wireframes, not claimed screenshots of a running app. The implemented UI is in `src/screens` and `src/components/UI.tsx`.

## Screen inventory
1. **Authentication:** brand header, separate sign-in / sign-up modes, contact and password fields, show-password control and a privacy/prototype disclosure.
2. **Home:** greeting, notifications shortcut, healthcare hero, consultation/service entry points, specialties, highly rated doctors, next booking and a wellness message.
3. **Explore:** search input, Doctors / Lab tests / Packages segments, location chips, speciality chips, a next-seven-days availability toggle and provider cards.
4. **Doctor profile:** credentials, specialism, city, experience, fees for online and in-person visits, brief biography and primary booking button.
5. **Booking:** visit type, a horizontally scrolling calendar, selected time slots, transparent price summary, explicit confirmation and success state.
6. **My bookings:** active/upcoming vs history segment, status badges, appointment details, cancel/reschedule affordances and empty state.

## UX rationale
- **Visual hierarchy:** prominent titles, one consistent indigo primary action per flow, concise provider cards, subdued metadata, consistent card radius and spacing.
- **Cross-platform consistency:** the same React Native components on Android and iOS; use flexbox and scrollable lists/rows rather than fixed pixel-width screens.
- **Error prevention:** date validation and disabled time chips reduce incorrect bookings before confirmation. Database errors are surfaced as actionable alerts rather than silent failure.
- **Feedback and trust:** appointment confirmation includes a reference, date, time, fee and hospital; cancellation changes status. A visible fictional-demo disclaimer prevents a patient confusing local bookings with a real hospital appointment.
- **Accessibility:** native text controls, visible labels and descriptive button accessibility labels for major actions. Perform further real-device tests with TalkBack, VoiceOver, text scaling and small screens before claiming full compliance.
- **Navigation:** five persistent bottom tabs for major sections, back arrow on detail screens, clear single-goal forms, history separated from active bookings.
- **Colour palette:** deep navy for headings, indigo for actions and selected states, mint for positive status, blue for health/lab content, orange for offers, and red for destructive actions. Contrast and icon+text status are preferred over colour-only indicators.

## Reusable components
`DoctorCard`, `ServiceCard`, `HospitalCard`, `Avatar`, `Button`, `Input`, `Pill`, `DateAndTime`, `Topbar`, `Card`, `Empty`. Shared typography and colour tokens live in `src/theme.ts`. These design choices reduce style inconsistency and make future accessibility adjustments less expensive.

## Device evidence to add before assessment submission
Screenshots must be captured from **the actual running app** on Android and iOS: sign-in, doctor search with filters, doctor profile, booking date and slot, booking confirmation, updated bookings after reschedule, cancellation, history, medical notes and notifications. Include device names, OS versions and test dates. The vector wireframes are supplementary design evidence, not substitutes for application screenshots.

**2026 UI refresh:** Wireframes recoloured in the new indigo/mint brand palette. The implemented app has richer card components and interaction states than these deliberately low-fidelity conceptual wireframes. See `UI-Redesign-Notes.md`.


## Additional screen — Data & Storage
The seventh screen is accessible through `Profile > My data & storage`. The layout shows a visible data integrity indicator, database name, table counts, user-owned counts, a Refresh action, a Test phone notification action, a privacy notice and a destructive Erase my data option with two confirmations. This provides explicit feedback rather than silently exposing low-level technical information. See `docs/storage-wireframe.svg` and `docs/storage-wireframe.png`.

The interface uses semantic accessibility roles on actionable items, descriptive buttons, large touch targets, strong contrast between indigo actions and white surfaces, and bounded content inside scrolling pages. These require device testing at large font settings and on narrow screens before claiming accessibility validation.
