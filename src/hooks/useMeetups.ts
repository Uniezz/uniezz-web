import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelMeetup, createOfficialMeetup, getMeetup, getMeetups } from '@/api';
import i18n from '@/i18n';

export function useMeetups() {
  return useQuery({
    queryKey: ['meetups', 'list'],
    queryFn: getMeetups,
    // Students join by themselves, so the counts move.
    staleTime: 30_000,
  });
}

export function useMeetup(id: string) {
  return useQuery({ queryKey: ['meetups', 'detail', id], queryFn: () => getMeetup(id) });
}

export function useCreateOfficialMeetup() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'meetup_create', progress: () => i18n.t('progress.meetupCreate') },
    mutationFn: createOfficialMeetup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meetups'] }),
  });
}

export function useCancelMeetup() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'meetup_cancel', progress: () => i18n.t('progress.meetupCancel') },
    mutationFn: cancelMeetup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meetups'] }),
  });
}
