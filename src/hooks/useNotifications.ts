import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteMyNotification, deleteMyNotifications, getMyNotifications } from '@/api';
import { NOTIFICATIONS_KEY, type NotificationPages, withoutNotifications } from '@/utils';

/** The student's notifications, newest first. */
export function useMyNotifications() {
  return useInfiniteQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: ({ pageParam }) => getMyNotifications(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 30_000,
  });
}

/** Whether the student has notifications they have not opened, for the dot on the bell. */
export function useHasNotifications() {
  const { data } = useMyNotifications();
  return Boolean(data?.pages[0]?.items?.length);
}

/** An opened notification leaves the list at once. */
export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'notification_open' },
    mutationFn: deleteMyNotification,
    onMutate: (id) =>
      queryClient.setQueryData<NotificationPages>(NOTIFICATIONS_KEY, (data) =>
        withoutNotifications(data, (item) => item.id !== id),
      ),
  });
}

/** Clears the whole list; it refetches afterwards, in case one came in meanwhile. */
export function useClearNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'notifications_clear' },
    mutationFn: deleteMyNotifications,
    onMutate: () =>
      queryClient.setQueryData<NotificationPages>(NOTIFICATIONS_KEY, (data) =>
        withoutNotifications(data, () => false),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  });
}
