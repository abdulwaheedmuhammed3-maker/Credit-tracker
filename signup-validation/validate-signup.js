'use strict';

function validateSignup(input, today = new Date()) {
  const errors = {};
  const data = input && typeof input === 'object' ? input : {};
  const clean = value => typeof value === 'string' ? value.trim() : '';
  const name = clean(data.fullName).replace(/\s+/gu, ' ');

  if (!name) errors.fullName = 'Enter your full name.';
  else if (Array.from(name).length < 2 || Array.from(name).length > 80) errors.fullName = 'Name must be between 2 and 80 characters.';
  else if (!/^[\p{L}\p{M}]+(?:[ '\u2019\-\u2010\u2011][\p{L}\p{M}]+)*$/u.test(name)) errors.fullName = 'Use letters, spaces, hyphens, or apostrophes only.';

  const email = clean(data.email);
  if (!email) errors.email = 'Enter your email address.';
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) errors.email = 'Enter a valid email address (maximum 254 characters).';

  const phone = clean(data.phone);
  const phoneCharsOk = /^\+?[0-9\s().-]+$/u.test(phone);
  const compactPhone = phone.replace(/[\s().-]/gu, '');
  if (!phone) errors.phone = 'Enter your Nigerian phone number.';
  else if (!phoneCharsOk || !(/^(?:\+234\d{10}|0\d{10})$/u.test(compactPhone))) errors.phone = 'Use +234 followed by 10 digits or 0 followed by 10 digits; spaces and hyphens are allowed.';

  const dob = clean(data.dateOfBirth);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(dob);
  if (!dob) errors.dateOfBirth = 'Enter your date of birth.';
  else if (!match) errors.dateOfBirth = 'Use YYYY-MM-DD for your date of birth.';
  else {
    const [, y, m, d] = match.map(Number);
    const parsed = new Date(Date.UTC(y, m - 1, d));
    const iso = parsed.toISOString().slice(0, 10);
    const currentDate = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())).toISOString().slice(0, 10);
    if (iso !== dob) errors.dateOfBirth = 'Enter a real calendar date.';
    else if (dob > currentDate) errors.dateOfBirth = 'Date of birth cannot be in the future.';
  }

  const programmes = new Set(['web-development', 'data-skills', 'digital-design']);
  if (!programmes.has(data.programme)) errors.programme = 'Choose Web development, Data skills, or Digital design.';

  const password = typeof data.password === 'string' ? data.password : '';
  if (password.length < 10 || password.length > 128 || !/\S/u.test(password)) errors.password = 'Password must be 10 to 128 characters and include a non-space character.';
  if (typeof data.confirmPassword !== 'string' || data.confirmPassword !== password) errors.confirmPassword = 'Confirmation must match your password.';
  if (data.consent !== true) errors.consent = 'You must agree to the programme terms to register.';

  return { valid: Object.keys(errors).length === 0, errors };
}

module.exports = { validateSignup };

