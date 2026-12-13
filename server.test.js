const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readFlag, writeFlag, getSummary, isAuthorized } = require('./server');

function withFile(run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flag-demo-'));
  const file = path.join(dir, 'flags.json');
  try { run(file); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('flag defaults off and feature is absent', () => {
  withFile(file => {
    assert.deepEqual(getSummary(file), { status: 'active', paymentReminder: false });
    assert.equal(readFlag(file), false);
  });
});

test('enabling the flag updates feature state immediately', () => {
  withFile(file => {
    writeFlag(true, file);
    assert.equal(readFlag(file), true);
    assert.deepEqual(getSummary(file), { status: 'active', paymentReminder: true });
  });
});

test('flag can be turned off and unauthorized updates are denied', () => {
  withFile(file => {
    writeFlag(true, file);
    writeFlag(false, file);
    assert.equal(readFlag(file), false);
    assert.deepEqual(getSummary(file), { status: 'active', paymentReminder: false });
    assert.equal(isAuthorized('Bearer correct', 'correct'), true);
    assert.equal(isAuthorized('Bearer wrong', 'correct'), false);
    assert.equal(isAuthorized('Bearer correct', ''), false);
  });
});


