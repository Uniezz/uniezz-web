import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso';

import type { ChatMessageView, ChatUnreadAtOpen } from '@/@types';
import { ReportDialog } from '@/components/features/reports';
import { useChatMessageDialogs, useChatMessageList } from '@/hooks';
import { UIEmpty, UIQueryError } from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { chatDay, LATEST_MESSAGE, messageKey } from '@/utils';
import { ChatDeleteDialog } from './ChatDeleteDialog';
import { ChatJumpToLatest } from './ChatJumpToLatest';
import { ChatMarker } from './ChatMarker';
import { ChatMessageBubble } from './ChatMessageBubble';
import type { ChatPreviewState } from './ChatImagePreview';
import { chatThreadVirtuosoProps } from './chatThreadVirtuoso';
import { ChatThreadSkeleton } from './ChatThreadSkeleton';

function EmptyThread() {
  const { t } = useTranslation();
  return (
    <UIEmpty>
      <p>{t('chat.emptyThread')}</p>
    </UIEmpty>
  );
}

const messageListComponents = { ...listComponents, EmptyPlaceholder: EmptyThread };

export function ChatMessageList({
  conversationId,
  isGroup,
  unreadAtOpen,
  target,
  jump,
  clearedSeq,
  peerLastReadSeq,
  onPreview,
}: {
  conversationId: string;
  clearedSeq: number;
  /** How far the other student of a direct chat has read; null for groups. */
  peerLastReadSeq: number | null;
  isGroup: boolean;
  unreadAtOpen: ChatUnreadAtOpen;
  target?: string;
  /** Changes on each arrow press, so the list scrolls back to the match it already shows. */
  jump?: number;
  onPreview: (preview: ChatPreviewState) => void;
}) {
  const { t, i18n } = useTranslation();
  const list = useRef<VirtuosoHandle>(null);
  // One dialog of each kind for the list, because a row is removed from the page when it scrolls away.
  const { messageToReport, messageToDelete, openReport, openDelete, closeReport, closeDelete } =
    useChatMessageDialogs();
  const {
    messages,
    firstItemIndex,
    aroundId,
    targetIndex,
    missingTarget,
    isPending,
    isLoaded,
    isError,
    refetch,
    loadOlderMessages,
    followNewMessages,
    handleAtBottomChange,
    isScrolledUp,
    newCount,
    getRow,
  } = useChatMessageList(conversationId, unreadAtOpen, {
    target,
    clearedSeq,
    withSystem: true,
  });

  // A match in the loaded history scrolls into view; remounting the list here made it flash empty.
  useEffect(() => {
    if (target && targetIndex >= 0)
      list.current?.scrollToIndex({ index: targetIndex, align: 'center' });
  }, [target, targetIndex, jump]);

  const jumpLabel =
    newCount > 0
      ? `${t('chat.jumpToLatest')}, ${t('chat.newMessages', { count: newCount })}`
      : t('chat.jumpToLatest');

  // as in the app, the message jumped to lights up once per jump, not again when it scrolls back in
  const flashKey = `${target}:${jump ?? 0}`;
  const [flashedKey, setFlashedKey] = useState<string>();

  const renderMessage = (itemIndex: number, message: ChatMessageView) => {
    const { outgoing, firstOfDay, firstUnread, position } = getRow(itemIndex, message);
    return (
      <>
        {firstOfDay ? (
          <ChatMarker variant="chip" role="listitem">
            {chatDay(message.createdAt, i18n.language)}
          </ChatMarker>
        ) : null}
        {firstUnread ? (
          <ChatMarker variant="divider" role="listitem">
            {t('chat.newMessages', { count: unreadAtOpen.count })}
          </ChatMarker>
        ) : null}
        <ChatMessageBubble
          message={message}
          outgoing={outgoing}
          position={position}
          isGroup={isGroup}
          isRead={outgoing && peerLastReadSeq !== null && message.seq <= peerLastReadSeq}
          onPreview={onPreview}
          onReport={openReport}
          onDelete={openDelete}
          flash={message.id === target && flashKey !== flashedKey ? flashKey : undefined}
          onFlashEnd={setFlashedKey}
        />
      </>
    );
  };

  return (
    <div
      className="relative flex h-full min-h-0 flex-col overflow-hidden px-3.5 pb-0 max-lg:px-2 max-lg:pt-2"
      role="log"
      aria-label={t('app.messages')}
    >
      {isPending ? <ChatThreadSkeleton /> : null}
      {isLoaded && (
        <Virtuoso
          // a new key only when other history loads around an older match
          key={aroundId ?? 'latest'}
          ref={list}
          data={messages}
          firstItemIndex={firstItemIndex}
          rangeChanged={loadOlderMessages}
          computeItemKey={messageKey}
          initialTopMostItemIndex={
            targetIndex >= 0 ? { index: targetIndex, align: 'center' } : LATEST_MESSAGE
          }
          alignToBottom
          followOutput={followNewMessages}
          // Small shifts after rows are measured still count as the bottom, so the jump button waits for a real scroll up.
          atBottomThreshold={100}
          atBottomStateChange={handleAtBottomChange}
          // Rows are drawn and measured before they reach the screen, and size fixes land in the same frame.
          {...chatThreadVirtuosoProps}
          components={messageListComponents}
          className="min-h-0 flex-1"
          style={{ height: '100%' }}
          itemContent={renderMessage}
        />
      )}
      {isScrolledUp && !target ? (
        <ChatJumpToLatest
          unreadCount={newCount}
          aria-label={jumpLabel}
          className="absolute right-3.5 bottom-4 max-lg:right-2 max-lg:bottom-5"
          onClick={() => list.current?.scrollToIndex(LATEST_MESSAGE)}
        />
      ) : null}
      {missingTarget ? (
        <p role="status">{t('chat.messageDeleted')}</p>
      ) : (
        isError && <UIQueryError retry={() => void refetch()} />
      )}
      <ReportDialog
        open={messageToReport !== null}
        onClose={closeReport}
        title={t('report.message')}
        targetType="message"
        targetId={messageToReport?.id ?? ''}
      />
      <ChatDeleteDialog message={messageToDelete} onClose={closeDelete} />
    </div>
  );
}
