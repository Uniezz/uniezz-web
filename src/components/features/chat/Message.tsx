import { Link } from '@tanstack/react-router';
import { Check, CheckCheck, Clock } from 'lucide-react';
import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatMessageView, ChatReactionEmoji } from '@/@types';
import { ReportButton } from '@/components/features/reports';
import { useChatMessageMenu, useLongPress } from '@/hooks';
import { cn } from '@/ui/cn';
import { UIAvatar, UIStaffName } from '@/ui/components';
import {
  appChatDay,
  authorName,
  chatClock,
  chatMessageText,
  isSameDay,
  chatMessageBodyVisible,
  isPhotoOnlyChatMessage,
  shownChatCard,
} from '@/utils';
import { ChatActionSheet } from './ChatActionSheet';
import { ChatShareDialog } from './ChatShareDialog';
import { ChatForwardedFrom } from './ChatForwardedFrom';
import { ChatLinkPreview } from './ChatLinkPreview';
import { ChatMessageReactions } from './ChatMessageReactions';
import { ChatReactionPicker } from './ChatReactionPicker';
import { ChatReactionsDialog } from './ChatReactionsDialog';
import { ChatReplyQuote } from './ChatReplyQuote';
import type { ChatPreviewState } from './ChatImagePreview';
import { ChatMessageContent } from './ChatMessageContent';
import { ChatMessageFlash } from './ChatMessageFlash';
import { ChatMessageText } from './ChatMessageText';
import { MessagePhotos } from './MessagePhotos';

export type MessageProps = {
  message: ChatMessageView;
  /** the message above, so a new day gets its date line */
  previous?: ChatMessageView;
  /** the message below, so a group names the sender once, under the last of a run */
  next?: ChatMessageView;
  isMine: boolean;
  isGroup: boolean;
  /** the other student has read this one: two ticks beside the time instead of one */
  isRead?: boolean;
  /** names for the ids system messages carry */
  names?: ReadonlyMap<string, string>;
  onDelete: (message: ChatMessageView) => void;
  onPhotoError: (message: ChatMessageView) => void;
  onPreview: (preview: ChatPreviewState) => void;
  /** set on the message a quote or search jumped to: it lights up once per jump */
  flash?: string;
  onFlashEnd?: (jump: string) => void;
};

/** Phone-only: the mobile app's Message — a bubble with its album, text and time, or a system line. */
export const Message = memo(function Message({
  message,
  previous,
  next,
  isMine,
  isGroup,
  isRead = false,
  names,
  onDelete,
  onPhotoError,
  onPreview,
  flash,
  onFlashEnd,
}: MessageProps) {
  const { t, i18n } = useTranslation();
  const isNewDay = !previous || !isSameDay(previous.createdAt, message.createdAt);
  const isPending = message.status === 'sending';
  const isSenderShown =
    isGroup &&
    !isMine &&
    message.kind !== 'system' &&
    (!next ||
      next.kind === 'system' ||
      next.sender.id !== message.sender.id ||
      !isSameDay(next.createdAt, message.createdAt));
  const senderName = message.sender.deleted
    ? t('app.accountDeleted')
    : authorName(message.sender) || t('apiState.student');

  return (
    <div role="listitem" className="flex flex-col pb-1.5">
      {isNewDay && (
        <p className="self-center pb-2 text-micro font-medium text-secondary">
          {appChatDay(message.createdAt, i18n.language, t('feed.today'))}
        </p>
      )}
      {message.kind === 'system' ? (
        <p className="self-center px-6 text-center text-micro text-secondary">
          {chatMessageText(message, t, names)}
        </p>
      ) : (
        <>
          {isPending || message.deletedAt ? (
            <Bubble
              message={message}
              isMine={isMine}
              isRead={isRead}
              onPhotoError={onPhotoError}
              onPreview={onPreview}
              flash={flash}
              onFlashEnd={onFlashEnd}
            />
          ) : isMine ? (
            <BubbleWithMenu
              message={message}
              isMine
              isRead={isRead}
              onDelete={onDelete}
              onPhotoError={onPhotoError}
              onPreview={onPreview}
              flash={flash}
              onFlashEnd={onFlashEnd}
            />
          ) : (
            <ReportButton
              targetType="message"
              targetId={message.id}
              placement="bottom"
              renderTrigger={({ onOpen }) => (
                <BubbleWithMenu
                  message={message}
                  isMine={false}
                  isRead={isRead}
                  onReport={onOpen}
                  onPhotoError={onPhotoError}
                  onPreview={onPreview}
                  flash={flash}
                  onFlashEnd={onFlashEnd}
                />
              )}
            />
          )}
          {isSenderShown && (
            <Link
              to="/connections/students/$profileId"
              params={{ profileId: message.sender.id ?? '' }}
              search={{ studentSearch: undefined }}
              disabled={!message.sender.id}
              data-ph-capture-attribute-label="Open message sender profile"
              className="mt-1 flex max-w-full min-w-0 items-center gap-1.5 self-start text-micro font-semibold text-secondary focus-visible:outline-2 focus-visible:outline-blue"
            >
              <UIAvatar
                size="xs"
                imgSrc={message.sender.avatarUrl ?? '/app/avatar.png'}
                alt=""
                className="shrink-0"
              />
              <UIStaffName roles={message.sender.roles}>{senderName}</UIStaffName>
            </Link>
          )}
        </>
      )}
    </div>
  );
});

type BubbleProps = {
  message: ChatMessageView;
  isMine: boolean;
  isRead?: boolean;
  onPhotoError: (message: ChatMessageView) => void;
  onPreview: (preview: ChatPreviewState) => void;
  flash?: string;
  onFlashEnd?: (jump: string) => void;
  /** toggles a reaction chip; a pending or deleted message has none */
  onReact?: (emoji: ChatReactionEmoji) => void;
};

/** Long press opens the shared message menu (see useChatMessageMenu) as a bottom sheet. */
function BubbleWithMenu({
  onDelete,
  onReport,
  ...props
}: BubbleProps & {
  onDelete?: (message: ChatMessageView) => void;
  onReport?: () => void;
}) {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { message, isMine } = props;
  const {
    options,
    selectAction,
    canReact,
    myEmoji,
    react,
    isReactionsOpen,
    setIsReactionsOpen,
    isForwardOpen,
    setIsForwardOpen,
  } = useChatMessageMenu(
    message,
    isMine,
    () => onReport?.(),
    (deleted) => onDelete?.(deleted),
  );
  const longPress = useLongPress(() => setIsMenuOpen(options.length > 0));
  return (
    <>
      <div
        {...longPress}
        className={cn(
          'max-w-full select-none [-webkit-touch-callout:none]',
          props.isMine ? 'self-end' : 'self-start',
        )}
      >
        <Bubble {...props} onReact={react} />
      </div>
      <ChatActionSheet
        open={isMenuOpen}
        onOpenChange={setIsMenuOpen}
        title={t('app.moreOptions')}
        options={options}
        onSelect={selectAction}
        header={
          canReact && (
            <ChatReactionPicker
              selected={myEmoji}
              onPick={(emoji) => {
                setIsMenuOpen(false);
                react(emoji);
              }}
              className="mt-2 gap-1 rounded-2xl border border-white-10 bg-white-5 p-1.5"
            />
          )
        }
      />
      <ChatReactionsDialog
        message={message}
        open={isReactionsOpen}
        onOpenChange={setIsReactionsOpen}
      />
      <ChatShareDialog
        content={{ forwardOfId: message.id }}
        open={isForwardOpen}
        onOpenChange={setIsForwardOpen}
      />
    </>
  );
}

/** as in the app: one tick once sent, two once the other student read it */
function MessageTicks({
  message,
  isMine,
  isRead,
}: {
  message: ChatMessageView;
  isMine: boolean;
  isRead: boolean;
}) {
  const { t } = useTranslation();
  if (!isMine || message.deletedAt) return null;
  if (message.status === 'sending') {
    return (
      <>
        <Clock size={14} className="text-white-60" aria-hidden="true" />
        <span className="sr-only">{t('chat.sending')}</span>
      </>
    );
  }
  const StatusIcon = isRead ? CheckCheck : Check;
  return (
    <>
      <StatusIcon size={14} className="text-white-60" aria-hidden="true" />
      <span className="sr-only">{t(isRead ? 'chat.read' : 'chat.sent')}</span>
    </>
  );
}

function Bubble({
  message,
  isMine,
  isRead = false,
  onPhotoError,
  onPreview,
  onReact,
  flash,
  onFlashEnd,
}: BubbleProps) {
  const { t, i18n } = useTranslation();
  const photos = message.attachments ?? [];
  const hasPhotos = photos.length > 0;
  const photoOnly = isPhotoOnlyChatMessage(message, photos.length);
  const hasContent = Boolean(
    shownChatCard(message) || message.poll || message.event || message.location,
  );
  const hasText = Boolean(message.deletedAt || message.body || hasContent);
  const clock = chatClock(message.createdAt, i18n.language);
  const time = message.editedAt ? t('chat.editedAt', { time: clock }) : clock;
  const handleOpen = (index: number) =>
    onPreview({
      images: photos.map(({ url }) => ({ url, name: t('app.attachedImage') })),
      index,
    });
  const handlePhotoError = () => onPhotoError(message);
  const reactions =
    onReact != null ? (
      <ChatMessageReactions message={message} outgoing={isMine} onToggle={onReact} />
    ) : isMine && !message.deletedAt ? (
      <span className="mr-auto h-5 shrink-0" aria-hidden="true" />
    ) : null;
  return (
    <div
      className={cn(
        'relative isolate flex flex-col rounded-2xl wrap-break-word whitespace-pre-wrap',
        isMine ? 'self-end bg-blue' : 'self-start border border-white-10 bg-surface-60',
        hasPhotos && photoOnly ? 'overflow-hidden p-0' : hasPhotos ? 'p-0.75' : 'max-w-65',
        message.status === 'sending' && 'opacity-60',
      )}
    >
      {flash !== undefined && <ChatMessageFlash jump={flash} onEnd={onFlashEnd} />}
      <div className="relative z-[1] flex min-w-0 flex-col">
        {(message.forward || message.replyTo) && !message.deletedAt && (
          <div className={cn('max-w-63', hasPhotos ? 'px-2 pt-1.5' : 'px-2.5 pt-2.5')}>
            {message.forward && <ChatForwardedFrom forward={message.forward} />}
            {message.replyTo && <ChatReplyQuote preview={message.replyTo} outgoing={isMine} />}
          </div>
        )}
        {hasPhotos && (
          <div className="relative">
            <MessagePhotos
              attachments={photos}
              onOpen={handleOpen}
              onError={handlePhotoError}
              className={photoOnly ? 'rounded-none' : undefined}
            />
            {/* a photo without text carries its time over the album, as in Telegram */}
            {!hasText && (
              <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-[10px] bg-ink-40 px-1.5 py-0.5 text-micro text-white">
                {time}
                <MessageTicks message={message} isMine={isMine} isRead={isRead} />
              </span>
            )}
          </div>
        )}
        {/* a photo without text has its time on the album, so its chips go under it, as in the app */}
        {hasPhotos && !hasText && reactions && (
          <div className="flex min-h-5 px-2 pt-1.5 pb-0.75">{reactions}</div>
        )}
        {hasText && (
          <div
            className={cn(
              'flex flex-col gap-0.5 pb-2',
              hasPhotos ? 'max-w-63 px-2.75 pt-1.5' : 'px-3.5 pt-2.5',
              !hasPhotos && (message.forward || message.replyTo) && 'pt-1',
            )}
          >
            <ChatMessageContent message={message} outgoing={isMine} />
            {(message.deletedAt || chatMessageBodyVisible(message)) && (
              <p className={cn('text-body', message.deletedAt ? 'text-secondary' : 'text-white')}>
                {chatMessageBodyVisible(message) ? (
                  <ChatMessageText body={message.body!} />
                ) : (
                  chatMessageText(message, t)
                )}
              </p>
            )}
            {message.linkPreview && !message.deletedAt && (
              <ChatLinkPreview preview={message.linkPreview} className="mt-1.5" />
            )}
            <div className="flex min-h-5 items-end gap-1">
              {reactions}
              <span
                className={cn(
                  'ml-auto flex shrink-0 items-center gap-1 pl-1 text-micro',
                  isMine ? 'text-white-60' : 'text-white-40',
                )}
              >
                {time}
                <MessageTicks message={message} isMine={isMine} isRead={isRead} />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
