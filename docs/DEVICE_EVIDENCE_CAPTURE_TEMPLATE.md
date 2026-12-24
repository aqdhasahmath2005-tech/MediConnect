# Real device test record (fill in after running the app)

**Tester:** __________  **Date/time:** __________  **Build/version:** __________

**Device / OS:** __________  **Screen resolution:** __________  **Installed via:** __________

| Test | Input / action | Expected | Actual observation | Status (PASS/FAIL/NOT RUN) | Evidence file |
|---|---|---|---|---|---|
| FT-01 | Register new fictional patient | New local account | | NOT RUN | |
| FT-02 | Wrong password | Reject login | | NOT RUN | |
| FT-03 | Search cardiology/city | Filter doctors | | NOT RUN | |
| FT-04 | Save appointment | Save and show details | | NOT RUN | |
| FT-05 | Restart app | Booking still present | | NOT RUN | |
| FT-06 | Try occupied slot | Booking rejected | | NOT RUN | |
| FT-07 | Reschedule booking | Time changes, no duplicate | | NOT RUN | |
| FT-08 | Cancel booking | Status cancelled | | NOT RUN | |
| FT-09 | Allow/deny notifications | Local UI still works | | NOT RUN | |
| FT-10 | Test notification button | Phone notification (if allowed) | | NOT RUN | |
| FT-11 | Save profile and note | SQLite counts update | | NOT RUN | |
| FT-12 | Close/reopen app | Counts and records persist | | NOT RUN | |
| FT-13 | Add support ticket | Ticket visible in history | | NOT RUN | |
| FT-14 | SQLite integrity screen | integrity=ok, FK errors=0 | | NOT RUN | |
| FT-15 | Large fonts/screen reader | Actions usable | | NOT RUN | |
| FT-16 | Android release APK install | Build launches | | NOT RUN | |
| FT-17 | iOS install/run | Cross-platform workflows | | NOT RUN | |
| FT-18 | Erase local account | Records deleted; signed out | | NOT RUN | |

Record defects: ID, severity, steps to reproduce, screenshot/log, fix, retest date. Include your own screenshots and logs in the final PDF appendix. SVG wireframes are design outputs, not device-execution evidence.
