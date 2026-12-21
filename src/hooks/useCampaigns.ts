import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createCampaign,
  deleteCampaign,
  getCampaigns,
  replaceCampaign,
  scheduleCampaign,
  testCampaign,
  unscheduleCampaign,
  unsubscribeFromEmailNews,
} from '@/api';
import i18n from '@/i18n';

export function useCampaigns() {
  return useInfiniteQuery({
    queryKey: ['campaigns'],
    queryFn: ({ pageParam }) => getCampaigns(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Statistics move by themselves while students open a campaign.
    staleTime: 30_000,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'campaign_create', progress: () => i18n.t('progress.campaignSave') },
    mutationFn: createCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  });
}

export function useReplaceCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'campaign_update', progress: () => i18n.t('progress.campaignSave') },
    mutationFn: replaceCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'campaign_delete', progress: () => i18n.t('progress.campaignDelete') },
    mutationFn: deleteCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  });
}

export function useScheduleCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'campaign_schedule',
      progress: () => i18n.t('progress.campaignSchedule'),
    },
    mutationFn: scheduleCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  });
}

export function useUnscheduleCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'campaign_unschedule',
      progress: () => i18n.t('progress.campaignUnschedule'),
    },
    mutationFn: unscheduleCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  });
}

export function useTestCampaign() {
  return useMutation({
    meta: { analyticsAction: 'campaign_test', progress: () => i18n.t('progress.campaignTest') },
    mutationFn: testCampaign,
  });
}

export function useUnsubscribeFromEmailNews() {
  return useMutation({
    meta: { analyticsAction: 'email_news_unsubscribe' },
    mutationFn: unsubscribeFromEmailNews,
  });
}
