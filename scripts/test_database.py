"""Executable tests against the app's exact schema.sql using Python SQLite.
These are SQL integrity/integration tests, NOT evidence of Android or iOS execution.
Run from the MediConnect project root: python scripts/test_database.py
"""
import sqlite3
import tempfile
from pathlib import Path

sql = Path('src/db/schema.sql').read_text(encoding='utf-8')
passed = 0

def check(name, action):
    global passed
    action()
    db.commit()
    passed += 1
    print(f'PASS DB-{passed:02d}: {name}')

def rejects(conn, action):
    try:
        action()
    except sqlite3.IntegrityError:
        conn.rollback()
        return
    raise AssertionError('Statement should have raised sqlite3.IntegrityError')

with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp)/'patient.sqlite'
    db = sqlite3.connect(path)
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript(sql)
    db.execute('INSERT INTO hospitals VALUES(?,?,?,?,?,?,?)',('h','Care Centre','Colombo','A','000','Sample','08:00–17:00'))
    db.execute('INSERT INTO doctors VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',('d','h','Dr. Test','GP','MBBS',5,3000,2500,'Sample',4.8,'#fff','1,2,3','09:00,09:30'))
    db.execute('INSERT INTO services VALUES(?,?,?,?,?,?,?,?)',('s','h','lab','Lab','Sample',1000,'15 min','Screening'))
    for uid in ['u1','u2']:
        db.execute('INSERT INTO users(id,full_name,contact,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)',
                   (uid,'Patient '+uid,uid+'@example.com','hash','salt','2026-12-15'))
    db.commit()
    def booking(id_, user, doctor, date, slot, service=None, status='confirmed', mode='in-person'):
        return db.execute('''INSERT INTO bookings(id,user_id,doctor_id,service_id,hospital_id,
               appointment_date,slot,consultation_type,price,status,created_at,updated_at)
               VALUES(?,?,?,?,?,?,?,?,?,?,?,?)''',
               (id_,user,doctor,service,'h',date,slot,mode,3000,status,'now','now'))
    booking('b1','u1','d','2027-01-03','09:00')
    db.commit()
    def doctor_hospital_join():
        row = db.execute('''SELECT h.name,h.city,h.address FROM doctors d
                            JOIN hospitals h ON h.id=d.hospital_id WHERE d.id='d' ''').fetchone()
        assert row == ('Care Centre','Colombo','A')
    check('Doctor listing retrieves its linked hospital details',doctor_hospital_join)
    def booking_hospital_join():
        row = db.execute('''SELECT h.name,h.city,h.address FROM bookings b
                            JOIN hospitals h ON h.id=b.hospital_id WHERE b.id='b1' ''').fetchone()
        assert row == ('Care Centre','Colombo','A')
    check('Saved appointment retrieves hospital details through its foreign key',booking_hospital_join)
    check('Doctor slot unique for different patients',lambda:rejects(db,lambda:booking('b2','u2','d','2027-01-03','09:00')))
    check('Patient cannot book two providers at same time',lambda:rejects(db,lambda:booking('b3','u1',None,'2027-01-03','09:00',service='s')))
    check('Booking must refer to exactly one doctor or service',lambda:rejects(db,lambda:booking('b4','u2','d','2027-01-03','10:00',service='s')))
    check('Booking must have at least one provider',lambda:rejects(db,lambda:booking('b5','u2',None,'2027-01-03','10:00')))
    check('Reject negative service price',lambda:rejects(db,lambda:db.execute("INSERT INTO services VALUES('s2','h','lab','x','x',-1,'x','x')")))
    check('Reject invalid service kind',lambda:rejects(db,lambda:db.execute("INSERT INTO services VALUES('s2','h','unknown','x','x',1,'x','x')")))
    check('Reject doctor with missing hospital',lambda:rejects(db,lambda:db.execute("INSERT INTO doctors VALUES('d2','missing','x','x','x',2,1,1,'x',4,'#','1','09:00')")))
    check('Reject invalid doctor rating',lambda:rejects(db,lambda:db.execute("INSERT INTO doctors VALUES('d2','h','x','x','x',2,1,1,'x',5.5,'#','1','09:00')")))
    check('Reject duplicate account contact',lambda:rejects(db,lambda:db.execute("INSERT INTO users(id,full_name,contact,password_hash,password_salt,created_at) VALUES('u3','x','u1@example.com','h','s','now')")))
    check('Reject unknown booking user',lambda:rejects(db,lambda:booking('b6','ghost','d','2027-01-03','10:00')))
    check('Reject unsupported booking status',lambda:rejects(db,lambda:booking('b7','u2','d','2027-01-03','10:00',status='pending')))
    check('Reject unsupported consultation type',lambda:rejects(db,lambda:booking('b7','u2','d','2027-01-03','10:00',mode='teleport')))
    def cancellation_releases():
        db.execute("UPDATE bookings SET status='cancelled' WHERE id='b1'")
        booking('b2','u2','d','2027-01-03','09:00')
        assert db.execute("SELECT COUNT(*) FROM bookings WHERE status='confirmed'").fetchone()[0] == 1
    check('Cancellation releases doctor slot',cancellation_releases)
    def unique_after_reschedule():
        # An update to an occupied slot must also respect the partial index.
        booking('b3','u1','d','2027-01-03','09:30')
        rejects(db,lambda:db.execute("UPDATE bookings SET slot='09:00' WHERE id='b3'"))
    check('Reschedule cannot steal an occupied slot',unique_after_reschedule)
    def notes_are_owned():
        db.execute("INSERT INTO medical_history VALUES('m1','u1','Note','Fictional note','2026-12-15')")
        assert db.execute("SELECT count(*) FROM medical_history WHERE user_id='u1'").fetchone()[0] == 1
    check('Patient medical notes stored with user key',notes_are_owned)
    def notifications_can_be_read():
        db.execute("INSERT INTO notifications(id,user_id,title,body,kind,created_at) VALUES('n1','u1','Saved','Body','confirmation','now')")
        db.execute("UPDATE notifications SET read_at='later' WHERE user_id='u1'")
        assert db.execute("SELECT read_at FROM notifications WHERE id='n1'").fetchone()[0] == 'later'
    check('Notification read/unread state persists in database',notifications_can_be_read)
    def tickets_saved():
        db.execute("INSERT INTO support_tickets VALUES('t1','u1','Subject','Local-only support request','open','now')")
        assert db.execute("SELECT status FROM support_tickets WHERE id='t1'").fetchone()[0] == 'open'
    check('Support ticket stored locally',tickets_saved)
    def schema_reinit():
        db.executescript(sql)
        assert db.execute("SELECT COUNT(*) FROM bookings WHERE id='b2'").fetchone()[0] == 1
    check('Re-running schema is idempotent',schema_reinit)
    def integrity():
        assert db.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        assert db.execute('PRAGMA foreign_key_check').fetchall() == []
    check('SQLite integrity and foreign keys valid',integrity)
    def reopen_persists():
        db.commit()
        external = sqlite3.connect(path)
        try:
            assert external.execute("SELECT COUNT(*) FROM bookings WHERE id='b2'").fetchone()[0] == 1
            assert external.execute("SELECT COUNT(*) FROM medical_history WHERE id='m1'").fetchone()[0] == 1
            assert external.execute('''SELECT h.name,h.city,h.address FROM bookings b
                                       JOIN hospitals h ON h.id=b.hospital_id WHERE b.id='b2' ''').fetchone() == ('Care Centre','Colombo','A')
        finally: external.close()
    check('Bookings, notes and linked hospital details persist across database connections',reopen_persists)
    def delete_owned_data():
        db.execute("DELETE FROM users WHERE id='u1'")
        for tbl in ('medical_history','notifications','support_tickets','bookings'):
            assert db.execute(f"SELECT COUNT(*) FROM {tbl} WHERE user_id='u1'").fetchone()[0] == 0
        assert db.execute("SELECT COUNT(*) FROM users WHERE id='u2'").fetchone()[0] == 1
    check('Account deletion cascades to owned data, preserves other accounts',delete_owned_data)
    db.close()
    print(f'\n{passed} SQL checks passed (Python sqlite3; not a native-device test).')
