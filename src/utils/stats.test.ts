import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mondayOffset, runningTotal } from './stats';

test('a calendar row starts on Monday', () => {
  assert.equal(mondayOffset('2026-12-21'), 0);
  assert.equal(mondayOffset('2026-12-24'), 3);
  assert.equal(mondayOffset('2026-12-27'), 6);
});

test('the running total adds every day to the ones before', () => {
  assert.deepEqual(runningTotal([1, 0, 3]), [1, 1, 4]);
});
