import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeContact, validateName, validatePassword, isFutureSlot, validISODate,
  validateBirthDate, canBookSlot, localDate, upcomingDates, currency, readableDate,
} from '../src/utils/validation.ts';

test('UT-01: Sri Lankan phone numbers are normalised',()=>{
  for(const v of ['071 234 5678','+94 71 234 5678','94712345678','071-234-5678'])
    assert.equal(normalizeContact(v),'+94712345678');
});
test('UT-02: email normalisation is case insensitive',()=>{
  assert.equal(normalizeContact(' Patient@EXAMPLE.COM '),'patient@example.com');
});
test('UT-03: malformed and overseas numbers are rejected',()=>{
  for(const v of ['abc','07123','0000000000','user @mail.com','+44712345678', 'a@@b.co'])
    assert.equal(normalizeContact(v),null);
});
test('UT-04: reject minimum and maximum name violations',()=>{
  assert.ok(validateName('A'));
  assert.ok(validateName('A'.repeat(71)));
  assert.equal(validateName('Asha Perera'),null);
});
test('UT-05: accept Unicode human names but reject digits',()=>{
  assert.equal(validateName('ஆஷா பெரேரா'),null);
  assert.ok(validateName('Patient 123'));
});
test('UT-06: password length limits and composition',()=>{
  assert.ok(validatePassword('aA1'));
  assert.ok(validatePassword('aA1'+'x'.repeat(72)));
  assert.ok(validatePassword('alllower123'));
  assert.ok(validatePassword('UPPERCASE123'));
  assert.ok(validatePassword('BothCasesOnly'));
  assert.equal(validatePassword('Valid1234'),null);
});
test('UT-07: normal and leap-year dates',()=>{
  assert.equal(validISODate('2026-02-30'),false);
  assert.equal(validISODate('2024-02-29'),true);
  assert.equal(validISODate('2025-02-29'),false);
  assert.equal(validISODate('2026-12-15'),true);
});
test('UT-08: DOB cannot be in future or before 1900',()=>{
  const now = new Date(2026,11,15);
  assert.equal(validateBirthDate('2026-12-16',now) !== null,true);
  assert.ok(validateBirthDate('1899-12-31',now));
  assert.equal(validateBirthDate('1990-05-12',now),null);
  assert.equal(validateBirthDate('',now),null);
});
test('UT-09: past and invalid appointment times are rejected',()=>{
  const now=new Date(2026,11,15,10,0);
  assert.equal(isFutureSlot('2026-12-15','09:00',now),false);
  assert.equal(isFutureSlot('2026-12-15','10:03',now),false);
  assert.equal(isFutureSlot('2026-12-16','12:00',now),true);
  assert.equal(isFutureSlot('2026-12-32','12:00',now),false);
  assert.equal(isFutureSlot('2026-12-16','24:00',now),false);
});
test('UT-10: doctor schedule respects working days',()=>{
  const now=new Date(2026,10,16,8,0); // Monday
  assert.equal(canBookSlot('2026-11-17','09:00','2,4','09:00,09:30',now),true);
  assert.equal(canBookSlot('2026-11-18','09:00','2,4','09:00,09:30',now),false);
});
test('UT-11: doctor schedule respects available times',()=>{
  const now=new Date(2026,10,16,8,0);
  assert.equal(canBookSlot('2026-11-17','15:00','2,4','09:00,09:30',now),false);
});
test('UT-12: date displays use Sri Lanka locale-friendly formatting',()=>{
  assert.match(readableDate('2026-12-15'),/Dec/);
});
test('UT-13: currency formats numbers',()=>{
  assert.match(currency(4500),/4,500/);
});
test('UT-14: upcoming date generator returns count and valid dates',()=>{
  assert.equal(upcomingDates(15).length,15);
  assert.ok(upcomingDates(4).every(validISODate));
});
test('UT-15: local date is YYYY-MM-DD',()=>{
  assert.equal(localDate(new Date(2026,0,3)),'2026-01-03');
});
