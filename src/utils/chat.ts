import type { TFunction } from 'i18next';
import type {
  ChatAttachment,
  ChatConversation,
  ChatDraftAttachment,
  ChatEvent,
  ChatEventAnswer,
  ChatLocation,
  ChatMessage,
  ChatPoll,
} from '@/@types';
import { getChatDraft } from './chatDrafts';
import { dateFormatter } from './dateFormat';
import { authorName } from './feed';

/** The name shown for a chat: the group name, or the other student. */
export function chatTitle(conversation: ChatConversation, deletedLabel: string) {
  if (conversation.kind === 'group') return conversation.name ?? '';
  const { peer } = conversation;
  return (peer && !peer.deleted && authorName(peer)) || deletedLabel;
}

/** Direct chats show the other student's photo. Groups have no photo yet. */
export const chatAvatar = (conversation: ChatConversation) =>
  conversation.peer?.avatarUrl ?? undefined;

/** Up to two letters for an avatar without a photo. Spreading keeps emoji whole. */
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0] ?? '')
    .join('')
    .toUpperCase();

/** The time of day for today's messages, and a short date for older ones. */
export function chatTime(iso: string, locale: string, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const sameDay = date.toDateString() === now.toDateString();
  return dateFormatter(
    locale,
    sameDay ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' },
  ).format(date);
}

export const isOwnMessage = (message: ChatMessage, myId: string | undefined) =>
  myId !== undefined && message.sender.id === myId;

/**
 * A direct chat opened from a connection but never written in stays out of the list until it has a
 * message or a draft. The open chat always stays, so the student sees where they are.
 */
export const isChatListed = (conversation: ChatConversation, openId: string | undefined) =>
  conversation.kind === 'group' ||
  conversation.lastMessage !== undefined ||
  conversation.id === openId ||
  getChatDraft(conversation.id) !== '';

/** The open chat comes from the URL. Without one, the newest chat is shown. */
export const selectedConversationId = (
  conversations: ChatConversation[],
  conversationId: string | undefined,
) => conversationId ?? conversations[0]?.id;

/** The time of day shown under a message bubble. */
export function chatClock(iso: string, locale: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
}

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** The date chip in a thread: Today, Yesterday, or a date. The year shows only when it is not this year. */
export function chatDay(iso: string, locale: string, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  // Rounded, because a day with a clock change is not 24 hours long.
  const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / (24 * 60 * 60 * 1000));
  if (daysAgo === 0 || daysAgo === 1) {
    const label = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-daysAgo, 'day');
    return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
  }
  const parts = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  }).formatToParts(date);
  // No dot after a short month ("лист."), and no text after the year ("2025 р.").
  return parts
    .filter(({ type }, index) => type !== 'literal' || index < parts.length - 1)
    .map(({ type, value }) => (type === 'month' ? value.replace('.', '') : value))
    .join('');
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The phone chat list's time, as in the app: the clock today, the weekday within 6 days, then the date. */
export function appChatTime(iso: string, locale: string, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const today = date.toDateString() === now.toDateString();
  return dateFormatter(
    locale,
    today
      ? { hour: '2-digit', minute: '2-digit' }
      : now.getTime() - date.getTime() < 6 * DAY_MS
        ? { weekday: 'short' }
        : { month: 'short', day: 'numeric' },
  ).format(date);
}

/** The phone thread's day chip, as in the app: `todayLabel` today, otherwise "Mon, Nov 28". */
export function appChatDay(iso: string, locale: string, todayLabel: string, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toDateString() === now.toDateString()
    ? todayLabel
    : dateFormatter(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(date);
}

/** The Chat tab badge's text, capped. */
export const unreadBadge = (count: number) => (count > 99 ? '99+' : String(count));

// photos per album row by count, as the app lays out a message album
export const CHAT_ALBUM_ROWS: Record<number, number[]> = {
  1: [1],
  2: [2],
  3: [1, 2],
  4: [2, 2],
  5: [2, 3],
};

// album row heights in px by photos in the row, as in the app
export const CHAT_ALBUM_ROW_HEIGHTS: Record<number, number> = { 1: 220, 2: 140, 3: 100 };

// the API's limit of images per message, as the app picks them
export const MAX_CHAT_PHOTOS = 5;

// the app's composer limit
export const CHAT_MESSAGE_MAX_LENGTH = 2000;

// "who can message me", narrowest last; it changes only new message requests
export const WHO_CAN_MESSAGE = [
  ['everyone', 'chat.whoEveryone'],
  ['university', 'chat.whoUniversity'],
  ['matches', 'chat.whoMatches'],
] as const;

// the conversationId the chat opens with, alongside a userId, before a message request exists
export const DRAFT_CHAT_ID = 'draft';

/** The open chat. Links carry conversationId over but not userId, so a draft left without its student is none. */
export const openChatId = (conversationId?: string, userId?: string) =>
  conversationId === DRAFT_CHAT_ID && !userId ? undefined : conversationId;

// the phone thread's loading placeholder: 56px bubbles, newest last, mine on the right
export const CHAT_SKELETON_BUBBLES = [
  { isMine: false, width: 180 },
  { isMine: false, width: 120 },
  { isMine: true, width: 200 },
  { isMine: false, width: 150 },
  { isMine: true, width: 110 },
  { isMine: true, width: 170 },
];

// the chat list's tabs, as in the app
export const CHAT_LIST_TABS = ['all', 'groups', 'requests'] as const;
export type ChatListTab = (typeof CHAT_LIST_TABS)[number];

/** The Requests tab's label with the count of loaded requests, and "+" when more are left to load. */
export const chatRequestsLabel = (label: string, count: number, hasMore: boolean) =>
  count > 0 ? `${label} (${count}${hasMore ? '+' : ''})` : label;

/** A message request: the recipient answers first; the sender has one text message, then waits. */
export const isChatRequestBlocking = (conversation: ChatConversation) =>
  conversation.status === 'pending' && (conversation.incoming === true || conversation.lastSeq > 0);

/** `from` on a student profile when the profile was opened from a chat screen. */
const chatReturnPathOrigin = () => {
  const origin = globalThis.location?.origin;
  return origin?.startsWith('http') ? origin : 'http://localhost';
};

export function conversationIdFromChatReturnPath(from: string | undefined): string | undefined {
  if (!from) return undefined;
  try {
    const { pathname, searchParams } = new URL(from, chatReturnPathOrigin());
    if (!['/chat', '/chat/'].includes(pathname)) return undefined;
    return searchParams.get('conversationId') ?? undefined;
  } catch {
    return undefined;
  }
}

export function chatReturnPathMatchesConversation(
  from: string | undefined,
  conversationId: string,
  userId?: string,
): boolean {
  const fromConversationId = conversationIdFromChatReturnPath(from);
  if (!fromConversationId) return false;
  if (fromConversationId === conversationId) return true;
  if (fromConversationId !== DRAFT_CHAT_ID || !userId || !from) return false;
  try {
    return new URL(from, chatReturnPathOrigin()).searchParams.get('userId') === userId;
  } catch {
    return false;
  }
}

/**
 * A message as one line, as the app shows it: the body, "Message deleted", "Photo", or the system
 * sentence naming who did what. `names` resolves member ids; an unknown id reads as "someone".
 */
export function chatMessageText(
  message: ChatMessage,
  t: TFunction,
  names?: ReadonlyMap<string, string>,
) {
  if (message.deletedAt) return t('chat.deletedMessage');
  const card = shownChatCard(message);
  if (card) return card.title ?? t('chat.cardUnavailable');
  if (message.poll) return t('chat.pollPreview', { question: message.poll.question });
  if (message.event) return t('chat.eventPreview', { title: message.event.title });
  if (message.location) return t(message.location.live ? 'chat.liveLocation' : 'chat.location');
  if (message.kind !== 'system') {
    if (message.body) return message.body;
    const attachments = message.attachments ?? [];
    if (!attachments.length) return '';
    const files = attachments.filter((attachment) => !isChatAttachmentImage(attachment));
    if (!files.length) return t('chat.photo');
    if (files.length === 1 && attachments.length === 1) return files[0].fileName || t('chat.file');
    return files.length === attachments.length ? t('chat.file') : t('chat.attachment');
  }
  const { event, params } = message.payload as {
    event?: unknown;
    params?: Record<string, unknown>;
  };
  const name = message.sender.deleted
    ? t('app.accountDeleted')
    : authorName(message.sender) || t('apiState.student');
  const nameOf = (id: unknown) => (typeof id === 'string' && names?.get(id)) || t('chat.someone');
  const title = typeof params?.name === 'string' ? params.name : '';
  switch (event) {
    case 'group_created':
      return t('chat.systemGroupCreated', { name, title });
    case 'renamed':
      return t('chat.systemRenamed', { name, title });
    case 'member_added': {
      const ids = Array.isArray(params?.userIds) ? params.userIds : [];
      return t('chat.systemMemberAdded', { name, names: ids.map(nameOf).join(', ') });
    }
    case 'member_removed':
      return t('chat.systemMemberRemoved', { name, target: nameOf(params?.userId) });
    case 'member_left':
      return t('chat.systemMemberLeft', { name });
    case 'owner_changed':
      return t('chat.systemOwnerChanged', { target: nameOf(params?.userId) });
    default:
      return t('chat.systemOther');
  }
}

/** The API's search rule: 1 to 5 words, each at least 3 characters. */
export function isThreadSearchValid(text: string) {
  const words = text.trim().split(/\s+/);
  return words.length <= 5 && words.every((word) => [...word].length >= 3);
}

export const NO_UNREAD = { count: 0, lastReadSeq: 0 };

export const attachmentIds = (sent: ChatDraftAttachment[]) =>
  sent.flatMap(({ mediaId }) => mediaId ?? []);

// a refused stream (a 5xx or 429) is opened again after 1 s, then 2, 4… up to a minute, with jitter
export const CHAT_STREAM_RETRY_BASE_MS = 1000;

export const CHAT_STREAM_RETRY_MAX_MS = 60_000;

/** The shared items a chat shows as cards; an unknown type, added later, shows as the message body. */
export const CHAT_CARD_TYPES = ['post', 'course', 'notes'];

/** The card a message shows: none when it was deleted or its type is unknown. */
export const shownChatCard = (message: ChatMessage) =>
  message.card && !message.deletedAt && CHAT_CARD_TYPES.includes(message.card.itemType)
    ? message.card
    : undefined;

/** A poll, event, location or card carries the same text in `body` for old clients; the card draws it. */
export const chatMessageBodyVisible = (message: ChatMessage) =>
  Boolean(message.body) &&
  !message.deletedAt &&
  !message.poll &&
  !message.event &&
  !message.location &&
  !shownChatCard(message);

/** Whether a chat attachment is an image (rendered in the photo grid rather than as a file chip). */
export const isChatAttachmentImage = (attachment: Pick<ChatAttachment, 'contentType'>) =>
  attachment.contentType.startsWith('image/');

/** A message that is only photos (and maybe reactions or a time row under them). */
export const isPhotoOnlyChatMessage = (message: ChatMessage, imageCount: number) =>
  imageCount > 0 &&
  !(message.attachments ?? []).some((attachment) => !isChatAttachmentImage(attachment)) &&
  !message.deletedAt &&
  !chatMessageBodyVisible(message) &&
  !message.forward &&
  !message.replyTo &&
  !message.linkPreview &&
  !message.poll &&
  !message.event &&
  !message.location &&
  !shownChatCard(message);

/** The answers to an event, in the order the card shows them. */
export const CHAT_EVENT_ANSWERS = [
  ['going', 'chat.eventGoing'],
  ['maybe', 'chat.eventMaybe'],
  ['no', 'chat.eventNo'],
] as const satisfies readonly (readonly [ChatEventAnswer, string])[];

/** The event once the viewer's answer becomes `answer`, before the API answers; null takes it back. */
export function answeredEvent(event: ChatEvent, answer: ChatEventAnswer | null): ChatEvent {
  const counts = { going: event.going, maybe: event.maybe, no: event.no };
  if (event.myAnswer) counts[event.myAnswer] -= 1;
  if (answer) counts[answer] += 1;
  return { ...event, ...counts, myAnswer: answer };
}

/** The poll once the viewer's choice becomes `optionIds`, before the API answers; empty takes it back. */
export function votedPoll(poll: ChatPoll, optionIds: number[]): ChatPoll {
  const before = new Set(poll.myVote ?? []);
  const after = new Set(optionIds);
  return {
    ...poll,
    myVote: optionIds,
    totalVoters: poll.totalVoters + (after.size > 0 ? 1 : 0) - (before.size > 0 ? 1 : 0),
    options: (poll.options ?? []).map((option) => ({
      ...option,
      votes: option.votes + (after.has(option.id) ? 1 : 0) - (before.has(option.id) ? 1 : 0),
    })),
  };
}

/** A live location still moving: the API sets stoppedAt when the sender stops it or its hour is up. */
export const isLiveChatLocation = (location: ChatLocation) =>
  Boolean(location.live && !location.live.stoppedAt);

export const chatMapsUrl = ({ lat, lng }: ChatLocation) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

/** A new poll starts with two empty options; the API takes up to ten. */
export const POLL_DEFAULT_VALUES = {
  question: '',
  options: [{ text: '' }, { text: '' }],
  multipleChoice: false,
  anonymous: false,
};
export const MAX_POLL_OPTIONS = 10;

/** A new event's form starts empty; `startsAt` is a datetime-local value. */
export const EVENT_DEFAULT_VALUES = { title: '', startsAt: '', place: '' };

/** The kinds of queued choice on one message: a newer one must not be undone by an older answer. */
export const CHAT_CHOICE_KINDS = ['reaction', 'poll-vote', 'event-answer'] as const;
