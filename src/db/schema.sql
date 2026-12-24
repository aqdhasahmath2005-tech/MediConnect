PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  contact TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  date_of_birth TEXT,
  gender TEXT,
  blood_group TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS hospitals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  description TEXT NOT NULL,
  hours TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  hospital_id TEXT NOT NULL REFERENCES hospitals(id),
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  qualification TEXT NOT NULL,
  experience INTEGER NOT NULL CHECK(experience >= 0),
  fee_inperson INTEGER NOT NULL CHECK(fee_inperson >= 0),
  fee_online INTEGER NOT NULL CHECK(fee_online >= 0),
  bio TEXT NOT NULL,
  rating REAL NOT NULL CHECK(rating BETWEEN 0 AND 5),
  accent TEXT NOT NULL,
  days TEXT NOT NULL,
  slots TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  hospital_id TEXT NOT NULL REFERENCES hospitals(id),
  kind TEXT NOT NULL CHECK(kind IN ('lab','package')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL CHECK(price >= 0),
  duration TEXT NOT NULL,
  category TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id TEXT REFERENCES doctors(id),
  service_id TEXT REFERENCES services(id),
  hospital_id TEXT NOT NULL REFERENCES hospitals(id),
  appointment_date TEXT NOT NULL,
  slot TEXT NOT NULL,
  consultation_type TEXT NOT NULL CHECK(consultation_type IN ('in-person','online')),
  price INTEGER NOT NULL CHECK(price >= 0),
  status TEXT NOT NULL CHECK(status IN ('confirmed','cancelled','completed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  notification_id TEXT,
  CHECK ((doctor_id IS NOT NULL AND service_id IS NULL) OR (doctor_id IS NULL AND service_id IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS unique_doctor_active_slot ON bookings(doctor_id, appointment_date, slot) WHERE status='confirmed' AND doctor_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS unique_patient_active_slot ON bookings(user_id, appointment_date, slot) WHERE status='confirmed';
CREATE INDEX IF NOT EXISTS bookings_by_user ON bookings(user_id, appointment_date);
CREATE INDEX IF NOT EXISTS doctors_by_specialty ON doctors(specialty);
CREATE TABLE IF NOT EXISTS medical_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  recorded_on TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  kind TEXT NOT NULL,
  created_at TEXT NOT NULL,
  read_at TEXT
);
CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('open','closed')),
  created_at TEXT NOT NULL
);
