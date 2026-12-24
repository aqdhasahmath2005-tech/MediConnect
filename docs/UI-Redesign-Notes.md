# MediConnect UI/UX Redesign — Indigo + Mint

## Brand direction

A patient-friendly, clean medical companion UI using deep indigo for trust, mint for wellbeing, white card surfaces, generous spacing and high-contrast navy typography. The UI replaces the original all-teal palette.

## Updated flows

- **Sign in / Sign up:** brand introduction, segmented switcher, clear validation messages, password visibility control, no prominent demo credentials.
- **Home:** personalised greeting, notification badge, hero CTA, search entry, service shortcuts, specialties, popular doctors, upcoming appointment and wellness guidance.
- **Explore:** search input, compact segmented care categories, scrollable location and specialty filters, result counts and availability toggle.
- **Appointments:** separate upcoming / history tabs, accessible status badges and date/time information.
- **Wellness:** mint/blue featured banner, cards for advice and support.
- **Profile:** gradient patient identity card, organized settings list, prominent safe logout action.
- **Shared components:** new cards, indigo buttons, circular badges, touch areas, date/time selectors and shadow hierarchy.
- **Bottom navigation:** clear selected state with icon background and text.

## Accessibility and responsive considerations

Use touch targets around 44–54 px, semantic buttons, text labels, horizontal overflow for location/specialty selectors, readable line heights, and no reliance on colour alone to communicate appointment status. The UI needs hands-on device verification: Android/iOS screen-size, keyboard behaviour, scaling and accessibility testing were not performed in this environment.

## Colour overrides

Edit `src/theme.ts` only for the core palette. Primary: `#4C63E6`; primaryDark: `#293B96`; accent: `#0DB69F`; background: `#F7F9FD`; navy: `#14213D`. Existing `C.teal*` aliases intentionally use the new indigo colours to preserve backwards compatibility.

## Implementation boundaries

This update focuses on the user interface and experience, not the underlying healthcare booking workflow. No live hospital integration has been added. Providers, fees and ratings remain fictional for the coursework demonstration. Earlier client installations may still retain the demo patient record stored by the old release; upgrading the source alone does not erase existing user data.
