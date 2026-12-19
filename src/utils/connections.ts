import type { ConnectionFilters, Gender, StudyLevel } from '@/@types';
import { ApiRequestError, apiErrorCode } from '@/api/errors';
import { apiErrorKey } from './apiErrorKey';
import type { operations } from '@/@types/schema';

export const defaultConnectionFilters: ConnectionFilters = {
  mode: 'friends',
  universities: [],
  faculty: null,
  levels: [],
  matchInterests: false,
  gender: null,
};

/** "uni:Faculty name" keeps faculties with the same name at different universities apart. */
export const facultyKey = (universityId: string, faculty: string) => `${universityId}:${faculty}`;

/** Empty filters are left out; faculty and level only narrow the study-buddy search. */
export function toDiscoverQuery({
  mode,
  universities,
  faculty,
  levels,
  matchInterests,
  gender,
}: ConnectionFilters): operations['discoverConnections']['parameters']['query'] {
  const studyBuddy = mode === 'studyBuddy';
  return {
    mode,
    university: universities.length > 0 ? universities : undefined,
    faculty: studyBuddy && faculty ? faculty.slice(faculty.indexOf(':') + 1) : undefined,
    level: studyBuddy && levels.length > 0 ? levels : undefined,
    gender: gender ?? undefined,
    sharedInterests: matchInterests || undefined,
  };
}

export const studyLevelLabels = {
  first_cycle: 'app.studyLevelFirstCycle',
  second_cycle: 'app.studyLevelSecondCycle',
  long_cycle: 'app.studyLevelLongCycle',
  third_cycle: 'app.studyLevelThirdCycle',
  phd_school: 'app.studyLevelPhdSchool',
} as const satisfies Record<StudyLevel, string>;

// the phone Meet tabs, as in the app
export const CONNECTION_MODES = [
  ['friends', 'app.friends'],
  ['studyBuddy', 'app.study'],
  ['dating', 'app.dating'],
] as const;

// opened together with the birth date, so the deck has cards; dating needs an adult with a full profile
export const DEFAULT_OPEN_TO = ['friends', 'studyBuddy'] as const;

// the backend allows this many likes per 24 hours
export const DAILY_LIKE_LIMIT = 50;

// candidate action errors by HTTP status, as the app shows them
export const CANDIDATE_ERRORS: Record<number, 'connections.cardExpired' | 'connections.likeLimit'> =
  {
    404: 'connections.cardExpired',
    429: 'connections.likeLimit',
  };

// short university names for the phone Meet card, as in the app; others show their id
export const UNIVERSITY_SHORT_NAMES: Record<string, string> = {
  umcs: 'UMCS',
  umlub: 'UM',
  kul: 'KUL',
  up: 'Przyrodniczy',
  pollub: 'Politechnika Lubelska',
  wspa: 'WSPA',
  wsei: 'WSEI',
  answp: 'ANS WP',
};

/** A calendar day ("2004-05-17") in local time, so the day never shifts. */
export const toCalendarDay = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

export function toggleValue<T>(list: T[], value: T) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

// "Show me", as the app's CONNECTION_GENDERS
export const GENDER_FILTERS = [
  [null, 'connections.everyone'],
  ['female', 'connections.women'],
  ['male', 'connections.men'],
] as const satisfies readonly (readonly [Gender | null, string])[];

// one Doctoral chip covers both PhD tracks
export const STUDY_LEVEL_FILTERS = [
  [['first_cycle'], 'app.studyLevelFirstCycle'],
  [['second_cycle'], 'app.studyLevelSecondCycle'],
  [['long_cycle'], 'app.studyLevelLongCycle'],
  [['third_cycle', 'phd_school'], 'app.studyLevelDoctoral'],
] as const satisfies readonly (readonly [readonly StudyLevel[], string])[];

/** removes the values when all are selected, otherwise adds the missing ones */
export const toggleValues = <T>(list: T[], values: readonly T[]) =>
  values.every((value) => list.includes(value))
    ? list.filter((item) => !values.includes(item))
    : [...list, ...values.filter((value) => !list.includes(value))];

/** The look of the match toast; react-hot-toast takes it with each `toast(…)` call. */
export const MATCH_TOAST_OPTIONS = {
  duration: 8000,
  style: {
    background: 'var(--color-surface)',
    border: '1px solid color-mix(in srgb, var(--color-green) 30%, transparent)',
    borderRadius: 16,
    color: 'white',
  },
};

/** The toast for a failed write here, as the app maps it. */
export function meetErrorKey(error: unknown) {
  const status = error instanceof ApiRequestError ? error.status : undefined;
  const code = apiErrorCode(error);
  if (status !== undefined && CANDIDATE_ERRORS[status]) return CANDIDATE_ERRORS[status];
  if (code === 'dating_requires_adult') return 'connections.datingRequiresAdult';
  if (code === 'dating_requires_profile') return 'connections.datingRequiresProfile';
  return apiErrorKey(error);
}
