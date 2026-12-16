import assert from 'node:assert/strict';
import test from 'node:test';
import { dayMoment, nearestSlot } from '../src/screens/booking/slots/moments.ts';

const at = (day, hours, minutes = 0) => new Date(2026, 11, day, hours, minutes).toISOString();

test('Une heure est rangée au bon moment de la journée', () => {
  assert.equal(dayMoment(at(17, 11, 59)), 'morning');
  assert.equal(dayMoment(at(17, 12)), 'afternoon');
  assert.equal(dayMoment(at(17, 17, 59)), 'afternoon');
  assert.equal(dayMoment(at(17, 18)), 'evening');
});

test('Le créneau proposé est le plus proche, avant ou après, et le plus tôt à égalité', () => {
  const slots = [9, 14, 16].map((hours) => ({ id: hours, start: at(17, hours) }));
  assert.equal(nearestSlot(slots, at(17, 10))?.id, 9);
  assert.equal(nearestSlot(slots, at(17, 13))?.id, 14);
  assert.equal(nearestSlot(slots, at(17, 15))?.id, 14);
  assert.equal(nearestSlot([], at(17, 15)), undefined);
});
