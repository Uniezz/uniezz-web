import type { AppNotification } from '@/@types';

/** The events the app can word; the API may add more, which stay out of the list. */
export const NOTIFICATION_EVENTS = [
  'match',
  'comment',
  'reply',
  'follow',
  'post_like',
  'comment_like',
  'course_comment',
  'referral',
] as const;

export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];

export const isKnownNotification = (
  notification: AppNotification,
): notification is AppNotification & { event: NotificationEvent } =>
  (NOTIFICATION_EVENTS as readonly string[]).includes(notification.event);

/** Where a notification opens: its post, the commented course, else the student who did it. */
export function notificationTarget({ postId, courseId, event, actor }: AppNotification) {
  if (postId) return { kind: 'post', id: postId } as const;
  if (event === 'course_comment' && courseId) return { kind: 'course', id: courseId } as const;
  return { kind: 'student', id: actor.id } as const;
}
