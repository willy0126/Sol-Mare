import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metrics, scenario, validate } from './cases.mjs';

const units = ['signature-1', 'essential-1', 'essential-2'].map((id) => ({ id, rate: 100 }));
function sample(code = 'C01', size = 2) {
  const requests = scenario(code, size, '2027-01-05', units);
  const fixture = { code, requests, deadlocks: 1, preview: code === 'C02' };
  const rows = [];
  const responses = requests.map((q, i) => {
    const timing = {
      begin: 2,
      arrived: 1,
      sent: 4,
      firstByte: 30,
      end: 31,
      requestId: q.requestId,
    };
    if ((i > 0 && ['C01', 'C03', 'C07', 'C08'].includes(code)) || (code === 'C02' && i > 1))
      return { ...timing, status: 409, error: code === 'C07' ? 'request_changed' : 'unavailable' };
    const prior = rows.find((r) => r.requestId === q.requestId);
    const id = prior?.id ?? crypto.randomUUID();
    if (!prior)
      rows.push({
        id,
        requestId: q.requestId,
        unit: i === 1 && ['C02', 'C06'].includes(code) ? 'essential-2' : q.unit,
        total: q.total,
        status: 'confirmed',
        arrival: q.arrival,
        departure: q.departure,
      });
    return { ...timing, status: 200, id, total: q.total };
  });
  return { fixture, responses, db: { rows, deadlocks: 1 } };
}
function evaluate({ fixture, responses, db }) {
  return validate(fixture, responses, db);
}
for (const [code, n] of Object.entries({
  C01: 2,
  C02: 10,
  C03: 2,
  C04: 2,
  C05: 5,
  C06: 3,
  C07: 2,
  C08: 2,
})) {
  test(code + ' accepts expected results', () => evaluate(sample(code, n)));
}
for (const [reason, corrupt] of Object.entries({
  conflict: (s) => {
    s.responses[1].error = 'price_changed';
  },
  double: (s) => {
    s.responses[1].status = 200;
  },
  duplicate: (s) => {
    s.db.rows.push(s.db.rows[0]);
  },
  mismatch: (s) => {
    s.db.rows[0].requestId = 'wrong';
  },
  missing: (s) => {
    s.db.rows = [];
  },
  sequential: (s) => {
    s.responses[0].sent = 35;
  },
  timeout: (s) => {
    s.responses[0].end = 15002;
  },
  deadlock: (s) => {
    s.db.deadlocks++;
  },
  wrongTotal: (s) => {
    s.responses[0].total = 1;
  },
})) {
  test('reject ' + reason, () => {
    const s = sample();
    corrupt(s);
    assert.throws(() => evaluate(s), assert.AssertionError);
  });
}
test('reject a slow winner even when p95 passes', () => {
  const s = sample('C02', 100);
  s.responses[0].end = 5100;
  assert.equal(metrics(s.responses).p95, 29);
  assert.throws(() => evaluate(s), /latency/);
});
test('a retry must keep its original ID', () => {
  const s = sample('C06', 3);
  s.responses[2].id = 'different';
  assert.throws(() => evaluate(s), assert.AssertionError);
});
test('reject multiple assignments on one unit', () => {
  const s = sample('C02', 10);
  s.db.rows[1].unit = s.db.rows[0].unit;
  assert.throws(() => evaluate(s), /Overlapping/);
});
test('nearest-rank p95 for each stage', () => {
  for (const [size, rank] of [
    [10, 10],
    [50, 48],
    [100, 95],
  ])
    assert.equal(
      metrics(Array.from({ length: size }, (_, i) => ({ begin: 0, end: size - i, status: 200 })))
        .p95,
      rank,
    );
});
