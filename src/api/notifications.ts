import { api } from './client';

/** The student's notifications, newest first: matches, comments, likes, follows and invites. */
export async function getMyNotifications(cursor?: string) {
  const { data } = await api.GET('/push/notifications/me', {
    params: { query: { cursor, limit: 20 } },
  });
  return data!;
}

/** Called when the student opens a notification; one already gone succeeds. */
export async function deleteMyNotification(id: string) {
  await api.DELETE('/push/notifications/{id}', { params: { path: { id } } });
}

export async function deleteMyNotifications() {
  await api.DELETE('/push/notifications/me');
}
