"""Dependency-free static packaging audit; run from the MediConnect root."""
from pathlib import Path
import json, re
root = Path('.')
pkg = json.loads((root/'package.json').read_text())
app = json.loads((root/'app.json').read_text())
expected = ['App.tsx','src/db/database.ts','src/db/schema.sql','src/db/schema.ts',
 'src/db/seed.ts','src/screens/Auth.tsx','src/screens/Profile.tsx','src/screens/Storage.tsx',
 'src/screens/Details.tsx','src/screens/Bookings.tsx','src/screens/Explore.tsx',
 'src/screens/UserFeatures.tsx','src/services/reminders.ts','eas.json',
 'docs/Task-A-Comparison.md','docs/Task-B-System-Design.md','docs/Task-C-Wireframes.md',
 'docs/Task-E-Test-Plan.md','docs/Task-F-User-Guide.md','docs/Task-F-Technical-Guide.md']
assert not [e for e in expected if not (root/e).is_file()], 'Required files missing'
assert 'expo-sqlite' in pkg['dependencies']
assert 'expo-notifications' in pkg['dependencies']
assert app['expo']['name'] == 'MediConnect'
assert json.loads((root/'eas.json').read_text())['build']['preview']['android']['buildType'] == 'apk'
assert 'databaseName="mediconnect-v1.db"' in (root/'App.tsx').read_text()
assert 'case \'storage\':' in (root/'App.tsx').read_text()
assert 'DELETE FROM users' in (root/'src/db/database.ts').read_text()
assert 'notifyAfterAction' in (root/'src/screens/Details.tsx').read_text()
assert 'PRAGMA foreign_keys = ON' in (root/'src/db/schema.sql').read_text()
assert not list((root/'assets').rglob('doctor-*')) if (root/'assets').exists() else True
# schema.ts literal must round-trip exactly to the source schema.sql
match = re.search(r'export const schema = ("(?:\\.|[^"\\])*");', (root/'src/db/schema.ts').read_text(), re.S)
assert match, 'Cannot locate bundled SQL'
assert json.loads(match.group(1)).strip() == (root/'src/db/schema.sql').read_text().strip(), 'SQL files differ'
print(f'PASS: project packaging audit ({len(expected)} required files, SQLite schema sync, build config, image-free doctors).')
