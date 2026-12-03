import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onboardingSteps } from './onboarding';

test('onboardingSteps asks for an invite code only in an account’s first 7 days', () => {
  const now = Date.parse('2026-12-10T00:00:00Z');
  assert.deepEqual(onboardingSteps('2026-12-09T00:00:00Z', now), [
    'photo',
    'details',
    'programmes',
    'invite',
  ]);
  assert.deepEqual(onboardingSteps('2026-12-01T00:00:00Z', now), [
    'photo',
    'details',
    'programmes',
  ]);
});
