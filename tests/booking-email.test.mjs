import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isValidEmail } from '../app/lib/email.ts';

test('reservation email format', () => {
  for (const email of ['', 'guest@example', 'guest@-example.com', 'guest@example-.com']) {
    assert.equal(isValidEmail(email), false, email);
  }
  for (const email of ['guest+booking@example.com', ' guest@example.com ']) {
    assert.equal(isValidEmail(email), true, email);
  }
  assert.equal(isValidEmail('a'.repeat(250) + '@example.com'), false);
});
