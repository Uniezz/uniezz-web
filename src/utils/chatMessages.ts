import type { InfiniteData } from '@tanstack/react-query';
import type {
  ChatAttachment,
  ChatMessage,
  ChatMessageView,
  ChatPage,
  SendMessageInput,
} from '@/@types';

export type ChatMessagePages = InfiniteData<ChatPage<ChatMessageView>, string | undefined>;

type Sender = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  avatarUrl: string | null;
  roles: string[] | null;
  roleName: string | null;
  style: ChatMessage['sender']['style'];
  universityId: string;
};

/**
 * A refetch signs every photo URL anew, and a new URL makes the browser load the photo again: it blinks.
 * A cached URL with a minute or more left is kept; an expiring one takes the fresh URL.
 */
export function keepLivePhotoUrls(
  previous: ChatMessagePages | undefined,
  next: ChatMessagePages,
  now = Date.now(),
): ChatMessagePages {
  const live = new Map<string, ChatAttachment>();
  for (const page of previous?.pages ?? [])
    for (const message of page.items ?? [])
      for (const photo of message.attachments ?? [])
        if (Date.parse(photo.expiresAt) - now > 60_000) live.set(photo.mediaId, photo);
  if (!live.size) return next;
  return {
    ...next,
    pages: next.pages.map((page) => ({
      ...page,
      items:
        page.items?.map((message) =>
          message.attachments
            ? {
                ...message,
                attachments: message.attachments.map((photo) => live.get(photo.mediaId) ?? photo),
              }
            : message,
        ) ?? page.items,
    })),
  };
}

const isSame = (a: ChatMessageView, b: ChatMessageView) =>
  a.id === b.id || (a.clientId !== null && a.clientId === b.clientId);

/** A message that is still sending is the newest. Everything else goes by `seq`. */
const rank = ({ status, seq }: ChatMessageView) => (status === 'sending' ? Infinity : seq);

/** Newest first. A message with the same id or client id is replaced, so a retry or echo never doubles it. */
export function mergeMessage(items: ChatMessageView[], message: ChatMessageView) {
  return [...items.filter((item) => !isSame(item, message)), message].sort((a, b) => {
    const [ra, rb] = [rank(a), rank(b)];
    return ra === rb ? 0 : rb > ra ? 1 : -1;
  });
}

/** Adds or replaces a message in the newest page. Leaves an empty cache empty. */
export function upsertMessage(data: ChatMessagePages | undefined, message: ChatMessageView) {
  if (!data) return data;
  const [first, ...rest] = data.pages.map((page) => ({
    ...page,
    items: (page.items ?? []).filter((item) => !isSame(item, message)),
  }));
  return { ...data, pages: [{ ...first, items: mergeMessage(first.items, message) }, ...rest] };
}

/**
 * Writes catch-up results into a loaded thread: a known message (or the pending one with its client id)
 * is replaced, a newer one joins the newest page, and an older one the loaded pages lack stays out.
 */
export function mergeFetchedMessages(
  data: ChatMessagePages | undefined,
  fetched: ChatMessageView[],
  /** a message with a reaction, vote or answer still queued: the server's in-between state would flip it back */
  isChoosing: (messageId: string) => boolean = () => false,
) {
  if (!data || fetched.length === 0) return data;
  const loaded = data.pages.flatMap((page) => page.items ?? []);
  const newestSeq = Math.max(0, ...loaded.filter((m) => m.status !== 'sending').map((m) => m.seq));
  const loadedMatch = (message: ChatMessageView) => loaded.find((item) => isSame(item, message));
  const replaceInPlace = (pages: ChatMessagePages, message: ChatMessageView) => ({
    ...pages,
    pages: pages.pages.map((page) => ({
      ...page,
      items:
        page.items?.map((item) =>
          !isSame(item, message)
            ? item
            : // its changeSeq stays too, so the catch-up after the last choice fetches it again
              isChoosing(item.id)
              ? {
                  ...message,
                  reactions: item.reactions,
                  poll: item.poll,
                  event: item.event,
                  changeSeq: item.changeSeq,
                }
              : message,
        ) ?? page.items,
    })),
  });
  const merged = fetched.reduce<ChatMessagePages>((pages, message) => {
    const match = loadedMatch(message);
    // a pending message sits on top, so the stored one takes its place by seq instead
    if (match)
      return match.status === 'sending'
        ? upsertMessage(pages, message)!
        : replaceInPlace(pages, message);
    return message.seq > newestSeq ? upsertMessage(pages, message)! : pages;
  }, data);
  return keepLivePhotoUrls(data, merged);
}

/** The highest change the thread holds: where its catch-up starts. */
export const newestChangeSeq = (data: ChatMessagePages | undefined) =>
  Math.max(0, ...(data?.pages ?? []).flatMap((page) => (page.items ?? []).map((m) => m.changeSeq)));

export function removeMessage(data: ChatMessagePages | undefined, clientId: string) {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items?.filter((item) => item.clientId !== clientId) ?? page.items,
    })),
  };
}

/** Changes one message wherever the loaded pages hold it. */
export function patchMessage(
  data: ChatMessagePages | undefined,
  messageId: string,
  patch: (message: ChatMessageView) => ChatMessageView,
) {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items?.map((item) => (item.id === messageId ? patch(item) : item)) ?? page.items,
    })),
  };
}

/** Empties a message and marks it as deleted, as the server does. */
export const markMessageDeleted = (data: ChatMessagePages | undefined, messageId: string) =>
  patchMessage(data, messageId, (message) => ({
    ...message,
    deletedAt: new Date().toISOString(),
    body: null,
    attachments: null,
    payload: {},
  }));

/** The message the student sees right after pressing send, before the server answers. */
export function createPendingMessage(
  { conversationId, body, clientId, replyTo, poll, event }: SendMessageInput,
  me: Sender | undefined,
): ChatMessageView {
  return {
    id: `pending-${clientId}`,
    conversationId,
    seq: 0,
    changeSeq: 0,
    kind: 'text',
    sender: {
      id: me?.id ?? null,
      firstName: me?.firstName ?? null,
      lastName: me?.lastName ?? null,
      username: me?.username ?? null,
      avatarUrl: me?.avatarUrl ?? null,
      roles: me?.roles ?? null,
      roleName: me?.roleName ?? null,
      style: me?.style ?? { nameHue: null, messageHue: null, badge: null, frame: null },
      universityId: me?.universityId ?? null,
      deleted: false,
    },
    body: body ?? null,
    payload: {},
    clientId,
    attachments: null,
    createdAt: new Date().toISOString(),
    deletedAt: null,
    replyTo: replyTo && {
      id: replyTo.id,
      available: true,
      body: replyTo.body?.slice(0, 100) ?? null,
      kind: replyTo.kind,
      sender: replyTo.sender,
    },
    editedAt: null,
    reactions: null,
    status: 'sending',
    ...pendingChatContent({ poll, event }),
  };
}

/** A poll or event as it shows before the API stores it: no votes or answers yet. */
export function pendingChatContent({
  poll,
  event,
}: Pick<SendMessageInput, 'poll' | 'event'>):
  Pick<ChatMessage, 'kind' | 'poll' | 'event'> | undefined {
  if (poll)
    return {
      kind: 'poll',
      poll: {
        question: poll.question,
        options: (poll.options ?? []).map(({ text }, index) => ({ id: index + 1, text, votes: 0 })),
        anonymous: poll.anonymous ?? false,
        multipleChoice: poll.multipleChoice ?? false,
        closed: false,
        closedAt: null,
        closesAt: poll.closesAt ?? null,
        myVote: [],
        totalVoters: 0,
        voters: [],
      },
    };
  if (event)
    return {
      kind: 'event',
      event: {
        title: event.title,
        startsAt: event.startsAt,
        endsAt: event.endsAt ?? null,
        place: event.place ?? null,
        canceledAt: null,
        ended: false,
        attendees: [],
        going: 0,
        maybe: 0,
        no: 0,
        myAnswer: null,
      },
    };
  return undefined;
}

// Virtuoso keeps the scroll position when older messages are added at the top only if `firstItemIndex`
// goes down by their number. It cannot be negative, so it starts high.
export const MESSAGE_START_INDEX = 1_000_000;

// The newest message: the list opens there, and the jump button scrolls there.
export const LATEST_MESSAGE = { index: 'LAST', align: 'end' } as const;

// A sending message has a `clientId` until the server gives it an `id`, so the key stays the same.
export const messageKey = (_: number, message: ChatMessageView) => message.clientId ?? message.id;
