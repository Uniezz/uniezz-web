import { useState } from 'react';
import type { ListRange } from 'react-virtuoso';

import type { ChatMessageView, ChatUnreadAtOpen } from '@/@types';
import {
  isOwnMessage,
  MESSAGE_START_INDEX,
  messagePosition,
  startsDay,
  startsUnread,
} from '@/utils';
import { useMessages } from './useChat';
import { useMyProfile } from './useMyProfile';

/** The messages of a thread, oldest first, and how Virtuoso loads, follows and groups them. */
export function useChatMessageList(
  conversationId: string,
  unreadAtOpen: ChatUnreadAtOpen,
  /** The phone thread shows system lines and "Message deleted" bubbles, as the app does. */
  { withSystem = false, withRename = false }: { withSystem?: boolean; withRename?: boolean } = {},
) {
  const { data: me } = useMyProfile();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useMessages(conversationId);
  // Pages are newest first, but the thread reads oldest first.
  const pages = (data?.pages ?? []).map((page) =>
    (page.items ?? []).filter(
      (message) =>
        withSystem ||
        message.kind === 'text' ||
        (withRename && message.kind === 'system' && message.payload?.event === 'renamed'),
    ),
  );
  const messages: ChatMessageView[] = pages.flat().reverse();
  const firstItemIndex = MESSAGE_START_INDEX - pages.slice(1).flat().length;

  // Older messages load before the student reaches the top.
  const loadOlderMessages = ({ startIndex }: ListRange) => {
    if (startIndex - firstItemIndex <= 30 && hasNextPage && !isFetchingNextPage)
      void fetchNextPage();
  };

  // A new message scrolls the list only at the bottom, or when it is the one being sent.
  const followNewMessages = (isAtBottom: boolean) =>
    isAtBottom || messages.at(-1)?.status === 'sending' ? 'auto' : false;

  // The newest message when the student scrolled up, or null at the bottom.
  const [leftAtSeq, setLeftAtSeq] = useState<number | null>(null);
  const handleAtBottomChange = (isAtBottom: boolean) =>
    setLeftAtSeq(isAtBottom ? null : messages.reduce((max, { seq }) => Math.max(max, seq), 0));
  const newCount =
    leftAtSeq === null
      ? 0
      : messages.filter((message) => message.seq > leftAtSeq && !isOwnMessage(message, me?.id))
          .length;

  const isFirstUnread = (index: number) =>
    unreadAtOpen.count > 0 &&
    startsUnread(messages[index - 1], messages[index], unreadAtOpen.lastReadSeq, me?.id);

  const getRow = (itemIndex: number, message: ChatMessageView) => {
    const index = itemIndex - firstItemIndex;
    const previous = messages[index - 1];
    const next = messages[index + 1];
    const firstUnread = isFirstUnread(index);
    const nextFirstUnread = next !== undefined && isFirstUnread(index + 1);
    return {
      outgoing: isOwnMessage(message, me?.id),
      firstOfDay: startsDay(previous, message),
      firstUnread,
      // The new messages divider also ends a group.
      position: messagePosition(
        firstUnread || previous?.kind === 'system' ? undefined : previous,
        message,
        nextFirstUnread || next?.kind === 'system' ? undefined : next,
      ),
    };
  };

  return {
    messages,
    firstItemIndex,
    isPending,
    isLoaded: data !== undefined,
    isError,
    refetch,
    loadOlderMessages,
    followNewMessages,
    handleAtBottomChange,
    isScrolledUp: leftAtSeq !== null,
    newCount,
    getRow,
  };
}
