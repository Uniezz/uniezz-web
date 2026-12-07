import { getProfilesCount } from '@/api';
import { useQuery } from '@tanstack/react-query';

export function useProfilesCount() {
  return useQuery({
    queryKey: ['profiles', 'count'],
    queryFn: getProfilesCount,
    staleTime: 5 * 60 * 1000,
  });
}
