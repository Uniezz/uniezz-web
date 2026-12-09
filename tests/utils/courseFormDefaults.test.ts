import { expect, test } from 'bun:test';
import { canUploadCourseMaterial, courseFormDefaults } from '../../src/utils/exams';
import { sampleProfile } from '../../src/utils/profileSkeletonData';

const programme = sampleProfile.programmes![0]!;
const faculties = [
  { id: 'science', name: 'Science' },
  { id: 'other', name: 'Other faculty' },
];

test('new courses prefill the faculty of the primary programme', () => {
  const defaults = courseFormDefaults(
    {
      ...sampleProfile,
      programmes: [
        { ...programme, isPrimary: false, faculty: 'Other faculty' },
        { ...programme, isPrimary: true, faculty: ' science ' },
      ],
    },
    faculties,
  );
  expect(defaults).toEqual({
    name: '',
    description: '',
    facultyId: 'science',
    difficulty: 3,
    materials: [],
    materialType: 'exam',
  });
});

test('profiles without a primary programme use the first programme', () => {
  expect(
    courseFormDefaults(
      { ...sampleProfile, programmes: [{ ...programme, isPrimary: false, faculty: 'Science' }] },
      faculties,
    ).facultyId,
  ).toBe('science');
});

test('a missing profile, programme or faculty leaves the faculty blank', () => {
  expect(courseFormDefaults(undefined, faculties).facultyId).toBe('');
  expect(courseFormDefaults({ ...sampleProfile, programmes: [] }, faculties).facultyId).toBe('');
  expect(
    courseFormDefaults(
      { ...sampleProfile, programmes: [{ ...programme, faculty: 'Arts' }] },
      faculties,
    ).facultyId,
  ).toBe('');
});

test('material uploads require the same university and primary programme faculty', () => {
  const profile = {
    ...sampleProfile,
    programmes: [{ ...programme, isPrimary: true, faculty: 'Science' }],
  };
  const course = { universityId: sampleProfile.universityId, faculty: ' science ' };
  expect(canUploadCourseMaterial(profile, course)).toBe(true);
  expect(canUploadCourseMaterial(undefined, course)).toBe(false);
  expect(canUploadCourseMaterial(profile, undefined)).toBe(false);
  expect(canUploadCourseMaterial(profile, { ...course, universityId: 'other' })).toBe(false);
  expect(canUploadCourseMaterial(profile, { ...course, faculty: 'Arts' })).toBe(false);
  expect(
    canUploadCourseMaterial(
      { ...profile, programmes: [{ ...profile.programmes[0]!, isPrimary: false }] },
      course,
    ),
  ).toBe(false);
});
