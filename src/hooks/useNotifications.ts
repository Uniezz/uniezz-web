import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import type { AppNotification, ChatPage } from '@/@types';
import { deleteMyNotification, deleteMyNotifications, getMyNotifications } from '@/api';

const notificationsKey = ['notifications'] as const;

type NotificationPages = InfiniteData<ChatPage<AppNotification>, string | undefined>;

/** The student's notifications, newest first. */
export function useMyNotifications() {
  return useInfiniteQuery({
    queryKey: notificationsKey,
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

const without = (data: NotificationPages | undefined, keep: (item: AppNotification) => boolean) =>
  data && {
    ...data,
    pages: data.pages.map((page) => ({ ...page, items: page.items?.filter(keep) ?? null })),
  };

/** An opened notification leaves the list at once. */
export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'notification_open' },
    mutationFn: deleteMyNotification,
    onMutate: (id) =>
      queryClient.setQueryData<NotificationPages>(notificationsKey, (data) =>
        without(data, (item) => item.id !== id),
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
      queryClient.setQueryData<NotificationPages>(notificationsKey, (data) =>
        without(data, () => false),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsKey }),
  });
}
