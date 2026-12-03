import type { QueryClient } from '@tanstack/react-query';
import type { TFunction } from 'i18next';

import type { ChatConversation } from '@/@types';
import { chatKeys } from './chatKeys';

type Presence = NonNullable<ChatConversation['presence']>;

/** The composer tells the others at most this often while the student types, as the API asks. */
export const CHAT_TYPING_INTERVAL = 4_000;
/** The indicator hides this long after the last typing event, as the API asks. */
export const CHAT_TYPING_TTL = 6_000;

const NO_ONE_TYPING: string[] = [];
const typing = new Map<string, string[]>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const subscribeChatTyping = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** The students typing in a chat now; the same empty list while no one is, so a quiet chat never re-renders. */
export const getChatTyping = (conversationId: string) =>
  typing.get(conversationId) ?? NO_ONE_TYPING;

/** A message from them, or the TTL ran out. */
export function clearChatTyping(conversationId: string, userId: string) {
  const key = `${conversationId}:${userId}`;
  clearTimeout(timers.get(key));
  timers.delete(key);
  const ids = typing.get(conversationId);
  if (!ids?.includes(userId)) return;
  const rest = ids.filter((id) => id !== userId);
  if (rest.length) typing.set(conversationId, rest);
  else typing.delete(conversationId);
  notify();
}

/** A typing event: shown until CHAT_TYPING_TTL passes without another. */
export function setChatTyping(conversationId: string, userId: string) {
  const key = `${conversationId}:${userId}`;
  clearTimeout(timers.get(key));
  timers.set(
    key,
    setTimeout(() => clearChatTyping(conversationId, userId), CHAT_TYPING_TTL),
  );
  const ids = getChatTyping(conversationId);
  if (ids.includes(userId)) return;
  typing.set(conversationId, [...ids, userId]);
  notify();
}

/** presence.updated: the other student of each cached direct chat with them goes online or off. */
export function patchChatPresence(queryClient: QueryClient, userId: string, presence: Presence) {
  const patch = (conversation: ChatConversation) =>
    conversation.peer?.id === userId ? { ...conversation, presence } : conversation;
  queryClient.setQueriesData<{ pages: { items: ChatConversation[] | null }[] }>(
    { queryKey: chatKeys.conversations() },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({ ...page, items: page.items?.map(patch) ?? null })),
      },
  );
  queryClient.setQueriesData<ChatConversation>(
    { queryKey: [...chatKeys.all, 'conversation'] },
    (conversation) => conversation && patch(conversation),
  );
}

/** As Telegram words it: "last seen at 14:32" today, "yesterday at 14:32", else the date. */
export function lastSeenText(seenAt: number, t: TFunction, locale: string, now = Date.now()) {
  const date = new Date(seenAt);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  if (date.toDateString() === new Date(now).toDateString()) return t('chat.lastSeenAt', { time });
  if (date.toDateString() === yesterday.toDateString())
    return t('chat.lastSeenYesterday', { time });
  const isThisYear = date.getFullYear() === new Date(now).getFullYear();
  const day = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: isThisYear ? undefined : 'numeric',
  }).format(date);
  return t('chat.lastSeenOn', { date: day });
}

/**
 * The line under a chat's name: who is typing, else the other student's online status in a direct
 * chat, else the member count of a group.
 */
export function chatStatusLine(
  conversation: Pick<ChatConversation, 'kind' | 'presence' | 'memberCount'>,
  typingIds: string[],
  names: ReadonlyMap<string, string>,
  t: TFunction,
  locale: string,
) {
  const [firstTyping] = typingIds;
  if (firstTyping) {
    if (conversation.kind !== 'group') return t('chat.typing');
    if (typingIds.length > 1) return t('chat.typingMany', { count: typingIds.length });
    return t('chat.typingName', { name: names.get(firstTyping) ?? t('apiState.student') });
  }
  if (conversation.kind === 'group')
    return t('chat.members', { count: conversation.memberCount ?? 0 });
  const { presence } = conversation;
  if (!presence) return undefined;
  if (presence.online) return t('chat.online');
  // null while hidden or never seen: Telegram's "last seen recently"
  return presence.lastSeenAt
    ? lastSeenText(Date.parse(presence.lastSeenAt), t, locale)
    : t('chat.lastSeenRecently');
}
