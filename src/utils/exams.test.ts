import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Profile } from '@/@types';
import { canUploadCourseMaterial } from './exams';

const profile = (faculty: string | null) =>
  ({
    universityId: 'umcs',
    programmes: [{ isPrimary: true, faculty }],
  }) as Profile;
const course = { universityId: 'umcs', faculty: 'Wydział Matematyki' };

test('uploads need the primary programme at the same university and faculty', () => {
  assert.equal(canUploadCourseMaterial(profile(' wydział matematyki '), course), true);
  assert.equal(canUploadCourseMaterial(profile('Wydział Prawa'), course), false);
  assert.equal(canUploadCourseMaterial(profile(null), course), false);
  assert.equal(
    canUploadCourseMaterial(profile('Wydział Matematyki'), { ...course, universityId: 'uw' }),
    false,
  );
});
