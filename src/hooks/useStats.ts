import { useQuery } from '@tanstack/react-query';
import { getActivity, getGrowth, getStoreRatings } from '@/api';

export function useGrowth() {
  return useQuery({ queryKey: ['stats', 'growth'], queryFn: getGrowth, staleTime: 60_000 });
}

export function useActivity() {
  return useQuery({ queryKey: ['stats', 'activity'], queryFn: getActivity, staleTime: 60_000 });
}

export function useStoreRatings() {
  return useQuery({
    queryKey: ['stats', 'store-ratings'],
    queryFn: getStoreRatings,
    // The stores update a rating about once a day.
    staleTime: 60 * 60_000,
  });
}
