import { createUniversity, getUniversities, replaceUniversity } from '@/api';
import i18n from '@/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useUniversities() {
  return useQuery({
    queryKey: ['universities'],
    queryFn: () => getUniversities(),
    staleTime: 60 * 60 * 1000,
  });
}

// Moderation also sees students of DOCUMENT universities, which the sign-in list leaves out.
export function useUniversitiesWithDocument() {
  return useQuery({
    queryKey: ['universities', 'withDocument'],
    queryFn: () => getUniversities(true),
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
