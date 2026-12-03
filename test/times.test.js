import test from 'node:test';
import assert from 'node:assert/strict';
import { withWorldTimes, parseUkTime, nextSessionInstant } from '../src/times.js';

test('reads UK session times', () => {
  assert.deepEqual(parseUkTime('7:00pm UK time'), { hour: 19, minute: 0 });
  assert.deepEqual(parseUkTime('12.30am'), { hour: 0, minute: 30 });
  assert.equal(parseUkTime('evening'), null);
});

test('first session (UK winter): times in Lagos, Johannesburg, Dubai and New York', () => {
  const now = new Date('2026-12-03T10:00:00Z');
  assert.equal(nextSessionInstant({ hour: 19, minute: 0 }, 'Friday, 11 December 2026', now).toISOString(), '2026-12-11T19:00:00.000Z');
  assert.equal(withWorldTimes('7:00pm UK time', 'Friday, 11 December 2026', now),
    '7:00pm UK time (8:00pm Lagos, 9:00pm Johannesburg, 11:00pm Dubai, 2:00pm New York)');
});

test('follows clock changes: New York moves first in March, then the UK', () => {
  // 19 March 2027: New York on summer time (from 14 March), UK not yet (28 March).
  assert.match(withWorldTimes('7:00pm UK time', 'Friday, 11 December 2026', new Date('2027-03-17T12:00:00Z')), /3:00pm New York/);
  // 2 April 2027: UK on summer time (7pm BST = 18:00 UTC).
  assert.equal(withWorldTimes('7:00pm UK time', '', new Date('2027-03-31T12:00:00Z')),
    '7:00pm UK time (7:00pm Lagos, 8:00pm Johannesburg, 10:00pm Dubai, 2:00pm New York)');
});

test('unreadable or empty session times are left alone', () => {
  assert.equal(withWorldTimes('Evenings', 'Friday, 11 December 2026'), 'Evenings');
  assert.equal(withWorldTimes('', ''), '');
});
