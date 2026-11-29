import type { StudyFile, Course, Profile, CreateCourseForm } from '@/@types';

export const studyFileTypeLabels = {
  exam: 'exams.typeExam',
  colloquium: 'exams.typeColloquium',
  lab: 'exams.typeLab',
  notes: 'exams.typeNotes',
} as const satisfies Record<StudyFile['type'], string>;

export function courseFormDefaults(profile: Profile | undefined): CreateCourseForm {
  const programme =
    profile?.programmes?.find(({ isPrimary }) => isPrimary) ?? profile?.programmes?.[0];
  return {
    name: '',
    description: '',
    universityId: profile?.universityId ?? '',
    faculty: programme?.faculty ?? '',
    // the course belongs to a programme; uploads need it to match the primary one
    subject: programme?.programme ?? '',
    semester: 1,
    difficulty: 3,
    materials: [],
    materialType: 'exam',
  };
}

/** Uploads need a primary programme at the course's university and faculty. */
export function canUploadCourseMaterial(
  profile: Profile | undefined,
  course: Pick<Course, 'universityId' | 'faculty'> | undefined,
): boolean {
  const primary = profile?.programmes?.find(({ isPrimary }) => isPrimary);
  if (!profile || !course || !primary?.faculty || profile.universityId !== course.universityId)
    return false;
  // shortcut: the profile programme has no facultyId, so the names are compared; ask the backend for it if they drift
  return (
    primary.faculty.trim().toLocaleLowerCase('pl') === course.faculty.trim().toLocaleLowerCase('pl')
  );
}
