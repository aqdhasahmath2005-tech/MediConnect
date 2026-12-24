import type { SQLiteDatabase } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { schema } from './schema';
import { doctors, hospitals, services, serviceTimes } from './seed';
import type { Booking, ConsultationType, Doctor, Hospital, InboxNotification, MedicalEntry, MedicalService, Patient } from '../types';
import { canBookSlot, isFutureSlot, localDateTime, normalizeContact, validateName, validatePassword, validateBirthDate } from '../utils/validation';
import { constantTimeEqual, hashPassword, newSalt } from '../services/security';
const id = () => Crypto.randomUUID();
const stamp = () => new Date().toISOString();
function error(e: unknown): string { return e instanceof Error ? e.message : String(e); }
const patientFields = 'id, full_name, contact, date_of_birth, gender, blood_group, created_at';
export async function initialiseDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(schema);
  for (const h of hospitals) await db.runAsync('INSERT OR IGNORE INTO hospitals VALUES (?,?,?,?,?,?,?)',h.id,h.name,h.city,h.address,h.phone,h.description,h.hours);
  for (const d of doctors) await db.runAsync('INSERT OR IGNORE INTO doctors VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',d.id,d.hospital_id,d.name,d.specialty,d.qualification,d.experience,d.fee_inperson,d.fee_online,d.bio,d.rating,d.accent,d.days,d.slots);
  for (const s of services) await db.runAsync('INSERT OR IGNORE INTO services VALUES (?,?,?,?,?,?,?,?)',s.id,s.hospital_id,s.kind,s.name,s.description,s.price,s.duration,s.category);

  // Upgrade only original app-generated text. Existing patients, bookings and
  // notification read/unread states are preserved.
  await db.execAsync(`
    UPDATE notifications SET title = 'Appointment saved'
      WHERE title = 'Booking confirmed' AND body LIKE '%Demo booking only%';
    UPDATE notifications SET body = replace(body,
      ' Demo booking only; no real hospital was contacted.',
      ' Added to your appointments.')
      WHERE body LIKE '%Demo booking only; no real hospital was contacted.%';
    UPDATE notifications SET body = replace(body,
      'Your booking for ', 'Your appointment for ')
      WHERE title = 'Appointment cancelled' AND body LIKE '%in this demo.%';
    UPDATE notifications SET body = replace(body,
      ' has been cancelled in this demo.', ' has been cancelled.')
      WHERE title = 'Appointment cancelled' AND body LIKE '%in this demo.%';
    UPDATE notifications SET body = replace(body,
      'Your booking has moved to ', 'Your appointment has moved to ')
      WHERE title = 'Appointment rescheduled' AND body LIKE '%local demonstration booking%';
    UPDATE notifications SET body = replace(body,
      ' This is a local demonstration booking.', ' Changes saved.')
      WHERE title = 'Appointment rescheduled' AND body LIKE '%local demonstration booking%';
    UPDATE notifications SET title = 'Health check-up packages',
      body = 'Explore check-up packages and wellness guidance in MediConnect.'
      WHERE kind = 'promotion' AND body LIKE '%fictional preventive health check packages%';
    UPDATE notifications SET body = 'Ask your healthcare professional which vaccinations are recommended for you.'
      WHERE kind = 'vaccination' AND body LIKE '%general educational information%';
  `);
  // Prior versions inserted descriptive sentences into the hospital table.
  // Update only exact seed rows, leaving any independently edited data alone.
  const legacyDescriptions: Record<string, string> = {
    h1: 'A fictional multidisciplinary care centre offering specialist appointments and diagnostics.',
    h2: 'A fictional community-focused clinic serving families in the Central Province.',
    h3: 'A fictional coastal provider with convenient preventive health services.',
    h4: 'A fictional northern Sri Lankan healthcare centre.',
    h5: 'A fictional family and preventive health clinic.',
    h6: 'A fictional centre for everyday consultations and check-ups.',
  };
  for (const h of hospitals) {
    await db.runAsync(
      'UPDATE hospitals SET description=? WHERE id=? AND description=?',
      h.description, h.id, legacyDescriptions[h.id],
    );
  }
}
export async function signUp(db: SQLiteDatabase, name: string, contactRaw: string, password: string): Promise<Patient> {
  const nErr=validateName(name); if (nErr) throw new Error(nErr);
  const contact=normalizeContact(contactRaw); if (!contact) throw new Error('Enter a valid email or Sri Lankan mobile number.');
  const pErr=validatePassword(password); if (pErr) throw new Error(pErr);
  const salt = await newSalt(); const uId=id();
  try {await db.runAsync('INSERT INTO users(id,full_name,contact,password_hash,password_salt,created_at) VALUES (?,?,?,?,?,?)',uId,name.trim(),contact,hashPassword(password,salt),salt,stamp());}
  catch (e) { if (error(e).includes('UNIQUE')) throw new Error('This email or mobile number is already registered.'); throw e; }
  return (await getPatient(db,uId))!;
}
export async function signIn(db: SQLiteDatabase, raw: string, password: string): Promise<Patient> {
  const contact=normalizeContact(raw);
  if (!contact) throw new Error('Enter a valid email or Sri Lankan mobile number.');
  const row = await db.getFirstAsync<Patient&{password_hash:string;password_salt:string}>('SELECT * FROM users WHERE contact=?',contact);
  // The same general message avoids revealing which identifiers exist.
  if (!row || !constantTimeEqual(hashPassword(password,row.password_salt),row.password_hash)) throw new Error('Incorrect email/mobile or password.');
  return (await getPatient(db,row.id))!;
}
export async function getPatient(db: SQLiteDatabase, userId: string): Promise<Patient|null> {
  return db.getFirstAsync<Patient>(`SELECT ${patientFields} FROM users WHERE id=?`, userId);
}
export async function savePatient(db: SQLiteDatabase, userId:string, name:string, dob:string, gender:string, blood:string):Promise<Patient> {
  const nErr=validateName(name); if (nErr) throw new Error(nErr);
  const bErr=validateBirthDate(dob); if (bErr) throw new Error(bErr);
  if (gender && !['Female','Male','Other','Prefer not to say'].includes(gender)) throw new Error('Choose a valid gender option.');
  if (blood && !['A+','A-','B+','B-','AB+','AB-','O+','O-','Unknown'].includes(blood)) throw new Error('Choose a valid blood group.');
  await db.runAsync('UPDATE users SET full_name=?,date_of_birth=?,gender=?,blood_group=? WHERE id=?',name.trim(),dob||null,gender||null,blood||null,userId);
  return (await getPatient(db,userId))!;
}
export async function listHospitals(db: SQLiteDatabase):Promise<Hospital[]> {return db.getAllAsync('SELECT * FROM hospitals ORDER BY city, name');}
export async function getHospital(db: SQLiteDatabase, hospitalId:string):Promise<Hospital|null> {return db.getFirstAsync('SELECT * FROM hospitals WHERE id=?',hospitalId);}
export async function listDoctors(db: SQLiteDatabase):Promise<Doctor[]> {return db.getAllAsync('SELECT d.*,h.name AS hospital_name,h.city,h.address AS hospital_address FROM doctors d JOIN hospitals h ON h.id=d.hospital_id ORDER BY d.rating DESC,d.name');}
export async function getDoctor(db: SQLiteDatabase,doctorId:string):Promise<Doctor|null> {return db.getFirstAsync('SELECT d.*,h.name AS hospital_name,h.city,h.address AS hospital_address FROM doctors d JOIN hospitals h ON h.id=d.hospital_id WHERE d.id=?',doctorId);}
export async function listServices(db: SQLiteDatabase):Promise<MedicalService[]> {return db.getAllAsync('SELECT s.*,h.name AS hospital_name,h.city,h.address AS hospital_address FROM services s JOIN hospitals h ON h.id=s.hospital_id ORDER BY s.kind DESC,s.price');}
export async function getService(db: SQLiteDatabase,serviceId:string):Promise<MedicalService|null> {return db.getFirstAsync('SELECT s.*,h.name AS hospital_name,h.city,h.address AS hospital_address FROM services s JOIN hospitals h ON h.id=s.hospital_id WHERE s.id=?',serviceId);}
export async function bookedDoctorSlots(db: SQLiteDatabase,doctorId:string,date:string):Promise<string[]> {const rows=await db.getAllAsync<{slot:string}>('SELECT slot FROM bookings WHERE doctor_id=? AND appointment_date=? AND status=?',doctorId,date,'confirmed'); return rows.map(r=>r.slot);}
export async function bookedPatientSlots(db: SQLiteDatabase,userId:string,date:string):Promise<string[]> {const rows=await db.getAllAsync<{slot:string}>('SELECT slot FROM bookings WHERE user_id=? AND appointment_date=? AND status=?',userId,date,'confirmed'); return rows.map(r=>r.slot);}
export async function createBooking(db: SQLiteDatabase, userId:string, kind:'doctor'|'service', targetId:string, date:string, time:string, consultation:ConsultationType):Promise<string> {
  if (!isFutureSlot(date,time)) throw new Error('Select an available future time slot.');
  if (localDateTime(date,time).getTime()>Date.now()+31*86400000) throw new Error('Choose a date within the next 30 days.');
  if (kind==='service' && consultation!=='in-person') throw new Error('Laboratory tests and packages require an in-person visit.');
  const doctor = kind==='doctor' ? await getDoctor(db,targetId) : null;
  const service = kind==='service' ? await getService(db,targetId) : null;
  if (!doctor && !service) throw new Error('Selected doctor or service is not available.');
  if (doctor && !canBookSlot(date,time,doctor.days,doctor.slots)) throw new Error('This doctor does not consult at the selected time.');
  if (service && (localDateTime(date,time).getDay()===0 || !serviceTimes.includes(time))) throw new Error('This service is not offered at the selected time.');
  const bookingId=id(); const now=stamp(); const name=doctor?.name || service!.name;
  const hospitalName=doctor?.hospital_name || service!.hospital_name;
  const city=doctor?.city || service?.city;
  const address=doctor?.hospital_address || service?.hospital_address;
  if (!hospitalName || !city || !address) throw new Error('The selected provider has no linked hospital information.');
  try {
    await db.withExclusiveTransactionAsync(async tx => {
      const clash = await tx.getFirstAsync<{id:string}>('SELECT id FROM bookings WHERE user_id=? AND appointment_date=? AND slot=? AND status=?',userId,date,time,'confirmed');
      if (clash) throw new Error('You already have a booking at this time.');
      if (doctor) {const occupied=await tx.getFirstAsync('SELECT id FROM bookings WHERE doctor_id=? AND appointment_date=? AND slot=? AND status=?',doctor.id,date,time,'confirmed'); if (occupied) throw new Error('That time slot has just been booked. Try another.');}
      await tx.runAsync('INSERT INTO bookings(id,user_id,doctor_id,service_id,hospital_id,appointment_date,slot,consultation_type,price,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)', bookingId,userId,doctor?.id||null,service?.id||null,doctor?.hospital_id||service!.hospital_id,date,time,consultation,doctor?(consultation==='online'?doctor.fee_online:doctor.fee_inperson):service!.price,'confirmed',now,now);
      await tx.runAsync('INSERT INTO notifications(id,user_id,title,body,kind,created_at) VALUES(?,?,?,?,?,?)',id(),userId,'Appointment saved',`${name} · ${hospitalName}, ${city} (${address}) · ${date} at ${time}. Saved on this device only; no hospital booking was made.`,'confirmation',now);
    });
  } catch (e) {if (error(e).includes('UNIQUE constraint failed')) throw new Error('This slot is no longer available. Choose another.'); throw e;}
  return bookingId;
}
const bookingQuery=`SELECT b.*, COALESCE(d.name,s.name) AS provider_name, COALESCE(d.specialty,s.category) AS provider_subtitle,h.name AS hospital_name,h.city,h.address AS hospital_address FROM bookings b LEFT JOIN doctors d ON d.id=b.doctor_id LEFT JOIN services s ON s.id=b.service_id JOIN hospitals h ON h.id=b.hospital_id`;
export async function listBookings(db: SQLiteDatabase,userId:string):Promise<Booking[]> {return db.getAllAsync<Booking>(bookingQuery+' WHERE b.user_id=? ORDER BY CASE b.status WHEN \'confirmed\' THEN 0 ELSE 1 END, b.appointment_date DESC,b.slot DESC',userId);}
export async function getBooking(db: SQLiteDatabase,userId:string, bookingId:string):Promise<Booking|null> {return db.getFirstAsync<Booking>(bookingQuery+' WHERE b.user_id=? AND b.id=?',userId,bookingId);}
export async function cancelBooking(db: SQLiteDatabase,userId:string,bookingId:string):Promise<string|null> {
  let notificationId:string|null=null;
  await db.withExclusiveTransactionAsync(async tx=>{
    const booking=await tx.getFirstAsync<Booking>('SELECT b.*,h.name AS hospital_name,h.city FROM bookings b JOIN hospitals h ON h.id=b.hospital_id WHERE b.id=? AND b.user_id=?',bookingId,userId);
    if (!booking || booking.status!=='confirmed') throw new Error('Only confirmed appointments can be cancelled.');
    if (!isFutureSlot(booking.appointment_date,booking.slot)) throw new Error('This appointment can no longer be cancelled.');
    notificationId=booking.notification_id;
    await tx.runAsync('UPDATE bookings SET status=?,notification_id=NULL,updated_at=? WHERE id=? AND user_id=?','cancelled',stamp(),bookingId,userId);
    await tx.runAsync('INSERT INTO notifications(id,user_id,title,body,kind,created_at) VALUES(?,?,?,?,?,?)',id(),userId,'Appointment cancelled',`Your locally saved appointment at ${booking.hospital_name}, ${booking.city} for ${booking.appointment_date} at ${booking.slot} has been cancelled.`,'confirmation',stamp());
  });
  return notificationId;
}
export async function rescheduleBooking(db: SQLiteDatabase,userId:string,bookingId:string,date:string,time:string):Promise<string|null> {
  if (!isFutureSlot(date,time) || localDateTime(date,time).getTime()>Date.now()+31*86400000) throw new Error('Select a valid future time in the next 30 days.');
  let oldNotif:string|null=null;
  try {
    await db.withExclusiveTransactionAsync(async tx=>{
      const row=await tx.getFirstAsync<Booking>('SELECT b.*,h.name AS hospital_name,h.city FROM bookings b JOIN hospitals h ON h.id=b.hospital_id WHERE b.id=? AND b.user_id=?',bookingId,userId);
      if (!row || row.status!=='confirmed') throw new Error('Only confirmed bookings can be rescheduled.');
      if (!isFutureSlot(row.appointment_date,row.slot)) throw new Error('Past appointments cannot be rescheduled.');
      if (row.appointment_date===date && row.slot===time) throw new Error('Please choose a different time.');
      if (row.doctor_id) {
        const doctor=await tx.getFirstAsync<Doctor>('SELECT * FROM doctors WHERE id=?',row.doctor_id);
        if (!doctor || !canBookSlot(date,time,doctor.days,doctor.slots)) throw new Error('Doctor unavailable at this time.');
        const occupied=await tx.getFirstAsync('SELECT id FROM bookings WHERE doctor_id=? AND appointment_date=? AND slot=? AND status=? AND id<>?',row.doctor_id,date,time,'confirmed',bookingId);
        if (occupied) throw new Error('The doctor slot is already taken.');
      } else if (localDateTime(date,time).getDay()===0 || !serviceTimes.includes(time)) throw new Error('Service unavailable at this time.');
      const patientClash=await tx.getFirstAsync('SELECT id FROM bookings WHERE user_id=? AND appointment_date=? AND slot=? AND status=? AND id<>?',userId,date,time,'confirmed',bookingId);
      if (patientClash) throw new Error('You have another booking at that time.');
      oldNotif=row.notification_id;
      await tx.runAsync('UPDATE bookings SET appointment_date=?,slot=?,notification_id=NULL,updated_at=? WHERE id=? AND user_id=?',date,time,stamp(),bookingId,userId);
      await tx.runAsync('INSERT INTO notifications(id,user_id,title,body,kind,created_at) VALUES(?,?,?,?,?,?)',id(),userId,'Appointment rescheduled',`Your locally saved appointment at ${row.hospital_name}, ${row.city} has moved to ${date} at ${time}. Changes saved on this device.`,'confirmation',stamp());
    });
  } catch (e) {if (error(e).includes('UNIQUE constraint failed')) throw new Error('Selected time is no longer available.'); throw e;}
  return oldNotif;
}
export async function saveReminderId(db:SQLiteDatabase,userId:string,bookingId:string,reminderId:string):Promise<void>{ await db.runAsync('UPDATE bookings SET notification_id=? WHERE id=? AND user_id=? AND status=?',reminderId,bookingId,userId,'confirmed'); }
export async function listMedical(db:SQLiteDatabase,userId:string):Promise<MedicalEntry[]> {return db.getAllAsync('SELECT * FROM medical_history WHERE user_id=? ORDER BY recorded_on DESC',userId);}
export async function addMedical(db:SQLiteDatabase,userId:string,title:string,details:string):Promise<void>{if(title.trim().length<3||title.trim().length>80)throw new Error('Title must be 3–80 characters.');if(details.trim().length<3||details.trim().length>1000)throw new Error('Details must be 3–1000 characters.');await db.runAsync('INSERT INTO medical_history VALUES(?,?,?,?,?)',id(),userId,title.trim(),details.trim(),new Date().toISOString().slice(0,10));}
export async function deleteMedical(db:SQLiteDatabase,userId:string,entryId:string):Promise<void>{await db.runAsync('DELETE FROM medical_history WHERE id=? AND user_id=?',entryId,userId);}
export async function listNotifications(db:SQLiteDatabase,userId:string):Promise<InboxNotification[]> {return db.getAllAsync('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 80',userId);}
export async function unreadNotifications(db:SQLiteDatabase,userId:string):Promise<number> {const r=await db.getFirstAsync<{n:number}>('SELECT COUNT(*) n FROM notifications WHERE user_id=? AND read_at IS NULL',userId);return r?.n??0;}
export async function markRead(db:SQLiteDatabase,userId:string):Promise<void>{await db.runAsync('UPDATE notifications SET read_at=? WHERE user_id=? AND read_at IS NULL',stamp(),userId);}
export async function addPromotion(db:SQLiteDatabase,userId:string):Promise<void>{const r=await db.getFirstAsync('SELECT id FROM notifications WHERE user_id=? AND kind=?',userId,'promotion');if(!r){await db.runAsync('INSERT INTO notifications(id,user_id,title,body,kind,created_at) VALUES(?,?,?,?,?,?)',id(),userId,'Health check-up packages','Explore check-up packages and wellness guidance in MediConnect.','promotion',stamp());await db.runAsync('INSERT INTO notifications(id,user_id,title,body,kind,created_at) VALUES(?,?,?,?,?,?)',id(),userId,'Vaccination awareness','Ask your healthcare professional which vaccinations are recommended for you.','vaccination',stamp());}}
export async function addSupportTicket(db:SQLiteDatabase,userId:string,subject:string,message:string):Promise<void>{if(subject.trim().length<5||subject.trim().length>100)throw new Error('Use a subject of 5–100 characters.');if(message.trim().length<15||message.trim().length>2000)throw new Error('Enter a message between 15 and 2000 characters.');await db.runAsync('INSERT INTO support_tickets VALUES(?,?,?,?,?,?)',id(),userId,subject.trim(),message.trim(),'open',stamp());}


// Read-only diagnostics help demonstrate actual SQLite integration in a live app.
// Unlike a mocked counter, each count comes from the device's active database.
export type StorageSummary = {
  databaseName: string;
  integrity: string;
  foreignKeyErrors: number;
  tables: {name: string; count: number}[];
  patientCounts: {bookings: number; notes: number; notifications: number; tickets: number};
};
export async function inspectStorage(db: SQLiteDatabase, userId: string): Promise<StorageSummary> {
  const tables = ['users','hospitals','doctors','services','bookings',
    'medical_history','notifications','support_tickets'];
  const values = await Promise.all(tables.map(async name => {
    // Table names only come from the hard-coded allowlist; never from user input.
    const row = await db.getFirstAsync<{n: number}>(`SELECT COUNT(*) AS n FROM ${name}`);
    return {name, count: row?.n ?? 0};
  }));
  const [integrity, foreignKeys, bookings, notes, notifications, tickets] = await Promise.all([
    db.getFirstAsync<{integrity_check: string}>('PRAGMA integrity_check'),
    db.getAllAsync('PRAGMA foreign_key_check'),
    db.getFirstAsync<{n: number}>('SELECT COUNT(*) n FROM bookings WHERE user_id=?', userId),
    db.getFirstAsync<{n: number}>('SELECT COUNT(*) n FROM medical_history WHERE user_id=?', userId),
    db.getFirstAsync<{n: number}>('SELECT COUNT(*) n FROM notifications WHERE user_id=?', userId),
    db.getFirstAsync<{n: number}>('SELECT COUNT(*) n FROM support_tickets WHERE user_id=?', userId),
  ]);
  return {
    databaseName: 'mediconnect-v1.db',
    integrity: integrity?.integrity_check ?? 'unknown',
    foreignKeyErrors: foreignKeys.length,
    tables: values,
    patientCounts: {
      bookings: bookings?.n ?? 0, notes: notes?.n ?? 0,
      notifications: notifications?.n ?? 0, tickets: tickets?.n ?? 0,
    },
  };
}

export type SupportTicket = {id:string; subject:string; message:string; status:string; created_at:string};
export async function listSupportTickets(db:SQLiteDatabase,userId:string):Promise<SupportTicket[]> {
  return db.getAllAsync<SupportTicket>(
    'SELECT id,subject,message,status,created_at FROM support_tickets WHERE user_id=? ORDER BY created_at DESC',userId);
}

// Account removal is limited to this device. The SQL foreign keys remove owned
// bookings, notes, inbox messages and local tickets, but cannot erase OS backups.
export async function deleteLocalAccount(db:SQLiteDatabase,userId:string):Promise<void> {
  await db.withExclusiveTransactionAsync(async tx => {
    const result = await tx.runAsync('DELETE FROM users WHERE id=?',userId);
    if (result.changes !== 1) throw new Error('Unable to find the local account.');
  });
}
