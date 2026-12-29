import assert from 'node:assert/strict';
import test from 'node:test';
import { bookingWindow, nextMonth, shift } from '../app/book/dates.ts';

test('KST 마감 시각 직전과 정각의 첫 입실일', () => {
  const before = bookingWindow(new Date('2026-12-30T08:59:59.999Z'));
  const after = bookingWindow(new Date('2026-12-30T09:00:00.000Z'));
  assert.deepEqual(before, { first: '2026-12-31', last: '2027-01-30' });
  assert.deepEqual(after, { first: '2027-01-01', last: '2027-01-30' });
});

test('한국 날짜가 바뀌면 마지막 입실일도 변경된다', () => {
  assert.equal(bookingWindow(new Date('2026-12-31T14:59:59Z')).last, '2027-01-31');
  assert.equal(bookingWindow(new Date('2026-12-31T15:00:00Z')).last, '2027-02-01');
});

test('입실 가능한 달의 마지막 날과 윤년, 다음 달까지 이어지는 7박', () => {
  assert.equal(nextMonth('2027-01-31'), '2027-02-28');
  assert.equal(nextMonth('2028-01-31'), '2028-02-29');
  assert.equal(nextMonth('2027-03-31'), '2027-04-30');
  assert.equal(shift('2028-02-29', 7), '2028-03-07');
});
