import { expect, test } from 'bun:test';
import {
  addProgrammeSchema,
  avatarImageSchema,
  profileSchema,
  profileFormSchema,
} from '../../src/schemas/profile';

test('profile names must be nonempty and are normalized', () => {
  expect(profileSchema.parse({ first: ' Jan ', last: ' Kowalski ' })).toEqual({
    first: 'Jan',
    last: 'Kowalski',
  });
  expect(profileSchema.safeParse({ first: '', last: 'Kowalski' }).success).toBe(false);
});

test('the profile form validates bio, interests and privacy', () => {
  const profile = {
    first: ' Jan ',
    last: ' Kowalski ',
    bio: 'Hello',
    interests: 'music, sport',
    privacy: { showEmail: false, showFaculty: true, showYear: false },
    photo: '/app/avatar.png',
    banner: '',
    song: '',
    gender: null,
  };
  expect(
    profileFormSchema.parse({ ...profile, bio: ' Hello ', interests: 'music, , sport ' }),
  ).toEqual({
    ...profile,
    first: 'Jan',
    last: 'Kowalski',
    bio: ' Hello ',
    interests: 'music, , sport ',
  });
  expect(profileFormSchema.safeParse({ ...profile, gender: 'female' }).success).toBe(true);
  expect(profileFormSchema.safeParse({ ...profile, gender: 'other' }).success).toBe(false);
  expect(profileFormSchema.safeParse({ ...profile, bio: 'x'.repeat(501) }).success).toBe(false);
  expect(profileFormSchema.safeParse({ ...profile, interests: 'x'.repeat(31) }).success).toBe(
    false,
  );
  expect(
    profileFormSchema.safeParse({ ...profile, interests: Array(11).fill('x').join(',') }).success,
  ).toBe(false);
});

test('a programme is picked from the catalogue', () => {
  expect(addProgrammeSchema.parse({ programmeId: 'p1' })).toEqual({ programmeId: 'p1' });
  expect(addProgrammeSchema.safeParse({ programmeId: '' }).success).toBe(false);
});

test('avatar images must be nonempty, supported, and at most 25 MB before compression', () => {
  expect(avatarImageSchema.safeParse(new File(['x'], 'a.png', { type: 'image/png' })).success).toBe(
    true,
  );
  expect(avatarImageSchema.safeParse(new File([], 'a.png', { type: 'image/png' })).success).toBe(
    false,
  );
  expect(
    avatarImageSchema.safeParse(new File(['x'], 'a.svg', { type: 'image/svg+xml' })).success,
  ).toBe(false);
  expect(
    avatarImageSchema.safeParse(
      new File([new Uint8Array(25 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' }),
    ).success,
  ).toBe(false);
});
