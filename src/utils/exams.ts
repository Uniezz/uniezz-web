import type { StudyFile, Course, Profile, CreateCourseForm } from '@/@types';

export const studyFileTypeLabels = {
  exam: 'exams.typeExam',
  colloquium: 'exams.typeColloquium',
  lab: 'exams.typeLab',
  notes: 'exams.typeNotes',
} as const satisfies Record<StudyFile['type'], string>;

export function courseFormDefaults(
  profile: Profile | undefined,
  faculties: { id: string; name: string }[],
): CreateCourseForm {
  const programme =
    profile?.programmes?.find(({ isPrimary }) => isPrimary) ?? profile?.programmes?.[0];
  // the primary programme's faculty, so its materials can be uploaded with the course
  const faculty = faculties.find(
    ({ name }) =>
      name.trim().toLocaleLowerCase('pl') === programme?.faculty?.trim().toLocaleLowerCase('pl'),
  );
  return {
    name: '',
    description: '',
    facultyId: faculty?.id ?? '',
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

export const EXAMS_TABS = ['reviews', 'professors', 'mine'] as const;

// a horizontal swipe longer than this flips the page, as the app's pager
export const EXAMS_SWIPE_DISTANCE = 60;

export function courseMaterialKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}
