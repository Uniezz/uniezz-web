import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toLocalInput } from './challenges';
import { meetupBody, meetupFormValues, meetupSchema } from './meetups';

const inDays = (days: number) =>
  toLocalInput(new Date(Date.now() + days * 86_400_000).toISOString());
const valid = {
  ...meetupFormValues,
  goal: ' Kawa ',
  place: 'Costa',
  point: { latitude: 51.2, longitude: 22.5 },
  startsAt: inDays(1),
};

test('an official plan needs a point on the map and a start within 92 days', () => {
  assert.equal(meetupSchema.safeParse(valid).success, true);
  assert.equal(meetupSchema.safeParse({ ...valid, point: null }).success, false);
  assert.equal(meetupSchema.safeParse({ ...valid, startsAt: '' }).success, false);
  assert.equal(meetupSchema.safeParse({ ...valid, startsAt: inDays(-1) }).success, false);
  assert.equal(meetupSchema.safeParse({ ...valid, startsAt: inDays(93) }).success, false);
  assert.equal(meetupSchema.safeParse({ ...valid, capacity: '501' }).success, false);
});

test('plan body carries the point as coordinates and the start in UTC', () => {
  assert.deepEqual(meetupBody(meetupSchema.parse(valid)), {
    goal: 'Kawa',
    place: 'Costa',
    latitude: 51.2,
    longitude: 22.5,
    startsAt: new Date(valid.startsAt).toISOString(),
    durationMinutes: 90,
    capacity: 100,
  });
});
