// Pure helpers: independently testable without React Native or the database.
export function normalizeContact(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(value) && value.length <= 254) return value;
  const phone = value.replace(/[\s()-]/g, '');
  if (/^07\d{8}$/.test(phone)) return '+94' + phone.slice(1);
  if (/^947\d{8}$/.test(phone)) return '+' + phone;
  if (/^\+947\d{8}$/.test(phone)) return phone;
  return null;
}
export function validateName(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length < 2 || trimmed.length > 70) return 'Enter a name between 2 and 70 characters.';
  if (!/^[\p{L}\p{M} .'’-]+$/u.test(trimmed)) return 'Name contains unsupported characters.';
  return null;
}
export function validatePassword(pw: string): string | null {
  if (pw.length < 8 || pw.length > 72) return 'Use 8–72 characters.';
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return 'Include uppercase, lowercase and a number.';
  return null;
}
export function localDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function localDateTime(date: string, time: string): Date {
  const [y,m,d] = date.split('-').map(Number); const [h,min] = time.split(':').map(Number);
  return new Date(y,m-1,d,h,min,0,0);
}
export function isFutureSlot(date: string, time: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  const dt = localDateTime(date,time);
  return !Number.isNaN(dt.getTime()) && localDate(dt) === date && dt.getHours() === Number(time.slice(0,2)) && dt.getMinutes() === Number(time.slice(3)) && dt.getTime() > now.getTime() + 5*60000;
}
export function validISODate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [y,m,d] = date.split('-').map(Number);
  return localDate(new Date(y,m-1,d)) === date;
}
export function validateBirthDate(date: string, now = new Date()): string | null {
  if (!date.trim()) return null;
  if (!validISODate(date)) return 'Use YYYY-MM-DD (example: 2001-05-21).';
  const birth = localDateTime(date, '00:00');
  if (birth > now || birth.getFullYear() < 1900) return 'Enter a valid date of birth.';
  return null;
}
export function canBookSlot(date: string, time: string, days: string, slots: string, now = new Date()): boolean {
  if (!isFutureSlot(date,time,now)) return false;
  const day = localDateTime(date,time).getDay();
  return days.split(',').includes(String(day)) && slots.split(',').includes(time);
}
export function currency(n: number): string { return `Rs. ${n.toLocaleString('en-US')}`; }
export function readableDate(date: string): string {
  const [y,m,d] = date.split('-').map(Number);
  return new Date(y,m-1,d).toLocaleDateString('en-LK',{ weekday:'short', day:'numeric', month:'short', year:'numeric' });
}
export function upcomingDates(total = 14): string[] {
  return Array.from({length: total}, (_,i) => { const d = new Date(); d.setDate(d.getDate()+i); return localDate(d); });
}
