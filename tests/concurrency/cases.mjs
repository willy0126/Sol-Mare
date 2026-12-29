import assert from 'node:assert/strict';
import { shift } from '../../app/book/dates.ts';

export const limits = { 10: 2000, 50: 3000, 100: 5000 };
export const localPlan = [
  ['C01', 2, 10],
  ['C02', 10, 3],
  ['C03', 2, 10],
  ['C04', 2, 10],
  ['C05', 5, 10],
  ['C06', 3, 1],
  ['C07', 2, 1],
  ['C08', 2, 1],
];
export const previewPlan = [10, 50, 100].map((n) => ['C02', n, 3]);

export function scenario(code, size, arrival, units) {
  const unit = ['C02', 'C05', 'C06', 'C07'].includes(code) ? 'essential-1' : 'signature-1';
  const nights = code === 'C03' ? 4 : 2;
  const rate = units.find((u) => u.id === unit).rate;
  const requests = Array.from({ length: size }, (_, i) => {
    const day = i && ['C03', 'C04'].includes(code) ? shift(arrival, 2) : arrival;
    return {
      action: 'reserve',
      arrival: day,
      departure: shift(day, nights),
      adults: 2,
      children: 0,
      unit,
      total: nights * rate,
      name: 'SOL MARE QA ' + code,
      email: 'qa+' + crypto.randomUUID() + '@example.com',
      requestId: crypto.randomUUID(),
    };
  });
  if (code === 'C05') requests.fill(requests[0]);
  if (code === 'C06') requests[2] = { ...requests[1] };
  if (code === 'C07') requests[1] = { ...requests[0], name: 'Changed name' };
  return requests;
}

export function metrics(responses) {
  const times = responses.map((r) => r.end - r.begin).sort((a, b) => a - b);
  const successes = responses.filter((r) => r.status === 200);
  return {
    p95: times[Math.ceil(times.length * 0.95) - 1],
    max: times.at(-1),
    confirmed: successes.map((r) => r.end - r.begin),
    soldOut: responses.filter((r) => r.status === 409 && r.error === 'unavailable').length,
    changed: responses.filter((r) => r.status === 409 && r.error === 'request_changed').length,
    errors: responses.filter(
      (r) =>
        r.status !== 200 &&
        !(r.status === 409 && ['unavailable', 'request_changed'].includes(r.error)),
    ).length,
  };
}

export function validate({ code, requests, preview, deadlocks }, responses, db) {
  const size = requests.length;
  assert.deepEqual(
    responses.map((r) => r.requestId).sort(),
    requests.map((r) => r.requestId).sort(),
  );
  const { confirmed, changed, soldOut, p95, max, errors } = metrics(responses);
  const expected = { C01: 1, C02: 2, C03: 1, C04: 2, C05: 5, C06: 3, C07: 1, C08: 1 }[code];
  assert.equal(errors, 0);
  assert.equal(confirmed.length, expected);
  assert.equal(changed, code === 'C07' ? 1 : 0);
  assert.equal(soldOut, size - expected - changed);
  assert.ok(max < 15000);
  assert.ok(Number.isInteger(deadlocks));
  assert.equal(db.deadlocks, deadlocks, 'Deadlock counter changed');
  assert.equal(db.rows.length, ['C02', 'C04', 'C06'].includes(code) ? 2 : 1);
  const ok = responses.filter((r) => r.status === 200);
  assert.equal(new Set(ok.map((r) => r.id)).size, db.rows.length);
  for (const r of ok) {
    const req = requests.find((q) => q.requestId === r.requestId);
    const row = db.rows.find((x) => x.requestId === r.requestId);
    assert.ok(row && row.id === r.id && r.total === req.total && row.total === req.total);
    assert.equal(row.status, 'confirmed');
    assert.equal(row.arrival, req.arrival);
    assert.equal(row.departure, req.departure);
    assert.equal(row.unit.split('-')[0], req.unit.split('-')[0]);
  }
  for (const row of db.rows)
    for (const other of db.rows) {
      if (row.id !== other.id && row.unit === other.unit)
        assert.ok(
          row.departure <= other.arrival || row.arrival >= other.departure,
          'Overlapping stays',
        );
    }
  if (['C02', 'C06'].includes(code))
    assert.deepEqual(db.rows.map((r) => r.unit).sort(), ['essential-1', 'essential-2']);
  if (code === 'C06') {
    assert.equal(db.rows.find((r) => r.requestId === requests[1].requestId).unit, 'essential-2');
    assert.equal(responses[1].id, responses[2].id);
  }
  if (code === 'C07' || code === 'C08')
    assert.deepEqual(
      responses.map((r) => r.status),
      [200, 409],
    );
  if (preview) {
    assert.ok(
      p95 <= limits[size] && confirmed.every((v) => v <= limits[size]),
      'Preview latency exceeded',
    );
  }
  if (['C06', 'C07', 'C08'].includes(code)) return null;
  assert.ok(
    Math.max(...responses.map((r) => r.arrived)) <= Math.min(...responses.map((r) => r.begin)),
    'Availability barrier missed',
  );
  const overlap =
    Math.min(...responses.map((r) => r.firstByte)) - Math.max(...responses.map((r) => r.sent));
  assert.ok(overlap > 2, 'Inconclusive HTTP overlap');
  return overlap;
}
