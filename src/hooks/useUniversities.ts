import { getUniversities } from '@/api';
import { useQuery } from '@tanstack/react-query';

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
