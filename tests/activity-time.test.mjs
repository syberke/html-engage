import test from 'node:test';
import assert from 'node:assert/strict';
import { activityTime, activityRows } from '../js/core/activity-time.js';

const midnight = Date.UTC(2026, 11, 28);
const start = midnight / 86400000;

test('normalizes stored numbers, strings and ISO timestamps', () => {
  for (const input of [midnight, String(midnight), midnight / 1000, String(midnight / 1000),
    new Date(midnight), '2026-12-28T07:00:00+07:00', '2026-12-28']) {
    assert.equal(activityTime(input), midnight);
  }
  assert.equal(activityTime(0), 0);
});

test('invalid times do not break rendering', () => {
  for (const input of ['Kemarin', 'Invalid Date', '', '2026-13-01', NaN, Infinity, 9e15,
    new Date(NaN), {}, [], null, undefined]) assert.equal(activityTime(input), null);
});

test('filters by UTC day without modifying the underlying activity log', () => {
  const data = { logs: ['invalid', 'next', 'valid', 'old', 'seed'],
    noteTimes: { 5: 'bad date', 4: midnight + 86400000, 3: midnight + 86399999, 2: midnight - 1 } };
  const rows = activityRows(data, { start, end: start }, start);
  assert.deepEqual(rows.map(row => row.message), ['valid', 'seed']);
  assert.equal(data.logs.length, 5);
  assert.equal(data.noteTimes[5], 'bad date');
});
