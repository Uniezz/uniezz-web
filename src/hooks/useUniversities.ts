import { createUniversity, getUniversities, replaceUniversity } from '@/api';
import i18n from '@/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Every university, DOCUMENT ones included: their students use the app, and staff and the landing show them.
export function useUniversities() {
  return useQuery({
    queryKey: ['universities'],
    queryFn: () => getUniversities(true),
    staleTime: 60 * 60 * 1000,
  });
}

// The sign-in page only: DOCUMENT universities sign in with Google or Apple, which the web lacks.
export function useSignInUniversities() {
  return useQuery({
    queryKey: ['universities', 'signIn'],
    queryFn: () => getUniversities(),
    staleTime: 60 * 60 * 1000,
  });
}

// Both lists start with ['universities'], so one invalidation refreshes them.
export function useCreateUniversity() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'university_create',
      progress: () => i18n.t('progress.universitySave'),
    },
    mutationFn: createUniversity,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['universities'] }),
  });
}

export function useReplaceUniversity() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'university_update',
      progress: () => i18n.t('progress.universitySave'),
    },
    mutationFn: replaceUniversity,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['universities'] }),
  });
}
