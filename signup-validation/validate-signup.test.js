'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateSignup } = require('./validate-signup');

const good = {
  fullName: 'Amina Bello',
  email: 'amina@example.ng',
  phone: '0803 123 4567',
  dateOfBirth: '2001-02-28',
  programme: 'web-development',
  password: 'Learning2026',
  confirmPassword: 'Learning2026',
  consent: true,
};
const check = (changes, today) => validateSignup({ ...good, ...changes }, today);

test('accepts a complete valid signup', () => assert.equal(validateSignup(good).valid, true));
test('accepts hyphenated and apostrophe names', () => {
  assert.equal(check({ fullName: "Anne-Marie O'Connor" }).valid, true);
  assert.equal(check({ fullName: 'Dapo Ọlúkọ́yà' }).valid, true);
});
test('accepts curly apostrophe and Unicode hyphen', () => assert.equal(check({ fullName: 'D’Arcy Smith‑Jones' }).valid, true));
test('trims and collapses extra spaces in a name', () => assert.equal(check({ fullName: '  Amina   Bello  ' }).valid, true));
test('rejects missing name and names with digits', () => {
  assert.ok(check({ fullName: '' }).errors.fullName);
  assert.ok(check({ fullName: 'Amina 2' }).errors.fullName);
});
test('accepts +234 and 0-prefixed Nigerian numbers with separators', () => {
  assert.equal(check({ phone: '+234 803-123-4567' }).valid, true);
  assert.equal(check({ phone: '0803-123-4567' }).valid, true);
});
test('rejects incomplete and malformed phone numbers', () => {
  assert.ok(check({ phone: '0803 123 456' }).errors.phone);
  assert.ok(check({ phone: '+234(0)8031234567' }).errors.phone);
  assert.ok(check({ phone: '0803abc1234' }).errors.phone);
});
test('accepts a leap-day date when it exists', () => assert.equal(check({ dateOfBirth: '2000-02-29' }).valid, true));
test('rejects impossible dates and future dates', () => {
  assert.ok(check({ dateOfBirth: '2001-02-29' }).errors.dateOfBirth);
  assert.ok(check({ dateOfBirth: '2099-01-01' }, new Date('2026-12-13T12:00:00Z')).errors.dateOfBirth);
});
test('requires ISO date format', () => assert.ok(check({ dateOfBirth: '13/12/2001' }).errors.dateOfBirth));
test('rejects malformed email and accepts a normal Nigerian domain', () => {
  assert.ok(check({ email: 'amina@localhost' }).errors.email);
  assert.equal(check({ email: 'amina.bello@example.com.ng' }).valid, true);
});
test('rejects programmes outside the published choices', () => assert.ok(check({ programme: 'cybersecurity' }).errors.programme));
test('enforces password length and matching confirmation', () => {
  assert.ok(check({ password: 'short', confirmPassword: 'short' }).errors.password);
  assert.ok(check({ confirmPassword: 'Different2026' }).errors.confirmPassword);
});
test('accepts a 128-character password and rejects 129 characters', () => {
  const password = 'A'.repeat(128);
  assert.equal(check({ password, confirmPassword: password }).valid, true);
  const tooLong = 'A'.repeat(129);
  assert.ok(check({ password: tooLong, confirmPassword: tooLong }).errors.password);
});
test('requires explicit consent', () => {
  assert.ok(check({ consent: false }).errors.consent);
  assert.ok(check({ consent: 'true' }).errors.consent);
});
test('reports all invalid fields in one result', () => {
  const result = validateSignup({});
  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['confirmPassword', 'consent', 'dateOfBirth', 'email', 'fullName', 'password', 'phone', 'programme'].sort());
});

