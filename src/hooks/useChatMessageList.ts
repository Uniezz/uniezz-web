import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import type { ListRange } from 'react-virtuoso';

import type { ChatMessageView, ChatUnreadAtOpen } from '@/@types';
import { ApiRequestError } from '@/api';
import {
  type ChatMessagePages,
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
  {
    withSystem = false,
    target,
    clearedSeq = 0,
  }: {
    withSystem?: boolean;
    target?: string;
    /** Messages up to here were deleted for the student, maybe on another device, and stay out. */
    clearedSeq?: number;
  } = {},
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
  const holds = (data: Pick<ChatMessagePages, 'pages'> | undefined) =>
    data?.pages.some((page) => page.items?.some((item) => item.id === target));
  // the pages around the last match stay when the next match is in them too, so the list only scrolls
  const [previousAnchor, setPreviousAnchor] = useState<string>();
  const anchor =
    !target || holds(live.data)
      ? undefined
      : previousAnchor &&
          holds(
            queryClient.getQueryData<ChatMessagePages>([
              ...chatKeys.messages(conversationId),
              'around',
              previousAnchor,
            ]),
          )
        ? previousAnchor
        : target;
  if (anchor !== previousAnchor) setPreviousAnchor(anchor);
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
    isFetchingPreviousPage,
    fetchPreviousPage,
  } = anchor ? around : live;
  const messages = useMemo((): ChatMessageView[] => {
    // Pages are newest first, but the thread reads oldest first.
    const pages = (data?.pages ?? []).map((page) =>
      (page.items ?? []).filter(
        // a message still sending has no seq yet; desktop hides system lines until it has markers for them
        ({ kind, seq }) => (withSystem || kind !== 'system') && (seq > clearedSeq || seq === 0),
      ),
    );
    return pages.flat().reverse();
  }, [data, clearedSeq, withSystem]);
  // Virtuoso keeps its place when the index moves by the messages added above the oldest one shown.
  const [firstItemIndex, setFirstItemIndex] = useState(MESSAGE_START_INDEX);
  const [oldestId, setOldestId] = useState<string>();
  if (messages[0]?.id !== oldestId) {
    const added = oldestId ? messages.findIndex(({ id }) => id === oldestId) : 0;
    if (added > 0) setFirstItemIndex((index) => index - added);
    setOldestId(messages[0]?.id);
  }

  // Older messages load before the student reaches the top.
  const loadOlderMessages = ({ startIndex, endIndex }: ListRange) => {
    if (startIndex - firstItemIndex <= 30 && hasNextPage && !isFetchingNextPage)
      void fetchNextPage();
    else if (
      anchor &&
      hasPreviousPage &&
      !isFetchingPreviousPage &&
      endIndex >= firstItemIndex + messages.length - 5
    )
      void fetchPreviousPage();
  };

  // A new message scrolls the list only at the bottom, or when it is the one being sent.
  const followNewMessages = (isAtBottom: boolean) =>
    messages.at(-1)?.status === 'sending' || (!target && isAtBottom) ? 'auto' : false;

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
