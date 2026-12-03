import type { Programme } from '@/@types';
import type { ProgrammeFormSchema } from '@/schemas';

/** A saved programme as form values. One typed before the catalogue has no programmeId yet. */
export function programmeFormValues(programme: Programme): ProgrammeFormSchema {
  const { id, programmeId, yearOfStudy, isPrimary, status, modeOfStudies } = programme;
  return { id, programmeId: programmeId ?? '', yearOfStudy, isPrimary, status, modeOfStudies };
}

export const STUDY_YEARS = ['1', '2', '3', '4', '5', '6'];

export const STUDY_MODES = [
  ['full_time', 'app.modeOfStudiesFullTime'],
  ['part_time', 'app.modeOfStudiesPartTime'],
] as const;

export const STUDY_STATUSES = [
  ['active', 'app.studyStatusActive'],
  ['graduated', 'app.studyStatusGraduated'],
  ['suspended', 'app.studyStatusSuspended'],
  ['cancelled', 'app.studyStatusCancelled'],
] as const;

export const EMPTY_PROGRAMME: ProgrammeFormSchema = {
  programmeId: '',
  yearOfStudy: null,
  isPrimary: false,
  status: 'active',
  modeOfStudies: null,
};
