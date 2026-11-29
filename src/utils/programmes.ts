import type { Programme } from '@/@types';
import type { ProgrammeFormSchema } from '@/schemas';

/** A saved programme as form values. One typed before the catalogue has no programmeId yet. */
export function programmeFormValues(programme: Programme): ProgrammeFormSchema {
  const { id, programmeId, yearOfStudy, isPrimary, status, modeOfStudies } = programme;
  return { id, programmeId: programmeId ?? '', yearOfStudy, isPrimary, status, modeOfStudies };
}
