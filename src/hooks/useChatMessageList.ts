import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ListRange } from 'react-virtuoso';

import type { ChatMessageView, ChatUnreadAtOpen } from '@/@types';
import { ApiRequestError } from '@/api';
import {
  chatKeys,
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
  { withSystem = false, target }: { withSystem?: boolean; target?: string } = {},
) {
  const { data: me } = useMyProfile();
  const live = useMessages(conversationId);
  const queryClient = useQueryClient();
  const liveError = live.error;
  useEffect(() => {
    if (liveError instanceof ApiRequestError && liveError.status === 404)
      void queryClient.invalidateQueries({
        queryKey: chatKeys.conversation(conversationId),
        exact: true,
      });
  }, [conversationId, liveError, queryClient]);
  const anchor =
    target && !live.data?.pages.some((page) => page.items?.some((item) => item.id === target))
      ? target
      : undefined;
  const around = useMessages(anchor ? conversationId : undefined, anchor);
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    hasPreviousPage,
    fetchPreviousPage,
  } = anchor ? around : live;
  // Pages are newest first, but the thread reads oldest first. System messages are not shown yet.
  const pages = (data?.pages ?? []).map((page) =>
    (page.items ?? []).filter(({ kind }) => withSystem || kind === 'text'),
  );
  const messages: ChatMessageView[] = pages.flat().reverse();
  const firstItemIndex =
    MESSAGE_START_INDEX - pages.slice((data?.pageParams.indexOf(undefined) ?? 0) + 1).flat().length;

  // Older messages load before the student reaches the top.
  const loadOlderMessages = ({ startIndex, endIndex }: ListRange) => {
    if (startIndex - firstItemIndex <= 30 && hasNextPage && !isFetchingNextPage)
      void fetchNextPage();
    else if (
      (anchor && isFetchingPreviousPage,
      hasPreviousPage &&
        !isFetchingPreviousPage &&
        endIndex >= firstItemIndex + messages.length - 5)
    )
      void fetchPreviousPage();
  };

  // A new message scrolls the list only at the bottom, or when it is the one being sent.
  const followNewMessages = (isAtBottom: boolean) =>
    !target && (isAtBottom || messages.at(-1)?.status === 'sending') ? 'auto' : false;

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
        firstUnread ? undefined : previous,
        message,
        nextFirstUnread ? undefined : next,
      ),
    };
  };

  return {
    messages,
    firstItemIndex,
    isPending,
    /** The message the loaded history centres on, when a match is older than the newest pages. */
    aroundId: anchor,
    targetIndex: target ? messages.findIndex((item) => item.id === target) : -1,
    missingTarget: Boolean(target && error instanceof ApiRequestError && error.status === 404),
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
