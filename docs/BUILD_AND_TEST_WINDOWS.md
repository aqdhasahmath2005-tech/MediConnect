# Run, verify and build MediConnect on Windows (VS Code)

1. Extract the ZIP. Open **the inner `MediConnect` folder**, which contains `package.json`, in VS Code. Avoid running npm commands from its parent folder.
2. Open Terminal > New Terminal and enter:
```powershell
npm install
npx expo install --fix
npm run test
python scripts/test_database.py
python scripts/audit_project.py
npm run typecheck
npx expo start -c
```
3. If `python` is missing on your PC, install Python 3, or run `py -3 scripts/test_database.py`. An installed Expo Go app can open QR codes; a native build is recommended for acceptance/notification testing.
4. In the installed app, register a fresh fictional account, book an available future slot, open Profile > My data & storage, and record the booking count. Force-close the app and re-open, then confirm My Appointments still contains the booking.
5. Test notification button under My data & storage; allow notifications in Android settings. Booking, cancel and reschedule request immediate local phone notifications. If OS permissions are denied, the booking still persists to the app's SQLite inbox.
6. Preview **installable APK**: `npm install -g eas-cli`, `eas login`, `eas build:configure`, `eas build --platform android --profile preview`. Download artifact from the EAS build page; install on Android and execute the manual test plan.
7. **iOS**: test on an iPhone with Expo Go if compatible; native `.ipa` requires Apple signing credentials and EAS iOS build. Do not claim iOS build success until a build completes.

## Common fixes
- `package.json not found`: `cd` into the *inner* `MediConnect` directory, then `dir package.json`.
- `expo/tsconfig.base` red underline: run `npm install` **in that directory**, restart TypeScript Server, then run `npm run typecheck`.
- SQL tables unchanged after editing schema: original `CREATE TABLE IF NOT EXISTS` does not migrate existing tables. Change schema only with a versioned migration; for this release the app schema is unchanged so old data survives.
- Notifications not appearing: check device Settings > Apps > MediConnect > Notifications, DND and silent mode; try an installed APK. Permission denial must not block booking.
- Network error during npm install: confirm connectivity/proxy; cannot compile or typecheck until dependencies are installed.

## Evidence checklist
For every manual test, capture actual screenshot(s), test date, device/OS, tested build, input, expected/actual result, PASS/FAIL, defect if any. Never invent screenshots or builds.
