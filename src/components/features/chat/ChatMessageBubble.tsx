import { Link } from '@tanstack/react-router';
import { Ban, Check, CheckCheck, Clock } from 'lucide-react';
import { memo, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { UIStaffName } from '@/ui/components/UIStaffName';

import type { ChatAttachment, ChatMessageView } from '@/@types';
import { useRefreshChatPhotos } from '@/hooks/useChat';
import { useChatMessageMenu } from '@/hooks/useChatMessageMenu';
import { UIAvatar } from '@/ui/components/UIAvatar';
import { UIContextMenu } from '@/ui/components/UIContextMenu';
import { cn } from '@/ui/cn';
import { toast } from '@/utils';
import {
  chatClock,
  chatMessageBodyVisible,
  initials,
  isChatAttachmentImage,
  isPhotoOnlyChatMessage,
} from '@/utils/chat';
import type { ChatMessagePosition } from '@/utils/chatGroups';
import { authorName } from '@/utils/feed';
import { ChatBubble } from './ChatBubble';
import { ChatFileChip } from './ChatFileChip';
import { ChatShareDialog } from './ChatShareDialog';
import { ChatForwardedFrom } from './ChatForwardedFrom';
import { ChatLinkPreview } from './ChatLinkPreview';
import type { UIImagePreviewState } from '@/ui/components';
import { ChatMessageContent } from './ChatMessageContent';
import { ChatMessageImages } from './ChatMessageImages';
import { ChatMessageFlash } from './ChatMessageFlash';
import { ChatMessageText } from './ChatMessageText';
import { ChatMessageReactions } from './ChatMessageReactions';
import { ChatMessageRow } from './ChatMessageRow';
import { ChatReactionPicker } from './ChatReactionPicker';
import { ChatReactionsDialog } from './ChatReactionsDialog';
import { ChatReplyQuote } from './ChatReplyQuote';

const ATTACHMENT_EXPIRY_BUFFER_MS = 60_000;

function isAttachmentUrlExpiring(expiresAt: string) {
  const expiresAtMs = Date.parse(expiresAt);
  return Number.isNaN(expiresAtMs) || expiresAtMs - Date.now() <= ATTACHMENT_EXPIRY_BUFFER_MS;
}

function triggerFileDownload(url: string, fileName: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener noreferrer';
  link.click();
}

export type ChatMessageBubbleProps = {
  message: ChatMessageView;
  outgoing: boolean;
  position: ChatMessagePosition;
  /** In a group chat, incoming messages show who wrote them. */
  isGroup: boolean;
  /** My message the other student has read. */
  isRead?: boolean;
  onPreview: (preview: UIImagePreviewState) => void;
  onReport: (message: ChatMessageView) => void;
  onDelete: (message: ChatMessageView) => void;
  /** set on the message a quote or search jumped to: it lights up once per jump */
  flash?: string;
  onFlashEnd?: (jump: string) => void;
};

/** One message row. It is memoized, so loading older pages does not re-render the rows on screen. */
export const ChatMessageBubble = memo(function ChatMessageBubble({
  message,
  outgoing,
  position,
  isGroup,
  isRead = false,
  onPreview,
  onReport,
  onDelete,
  flash,
  onFlashEnd,
}: ChatMessageBubbleProps) {
  const { t } = useTranslation();
  const { sender, body } = message;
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
  } = useChatMessageMenu(message, outgoing, onReport, onDelete);
  const refreshPhotos = useRefreshChatPhotos();

  const isDeleted = message.deletedAt !== null;
  const attachments = message.attachments ?? [];
  const images = attachments.filter(isChatAttachmentImage);
  const files = attachments.filter((attachment) => !isChatAttachmentImage(attachment));
  const photoOnly = isPhotoOnlyChatMessage(message, images.length);

  const endsGroup = position === 'last' || position === 'single';
  const senderName = (!sender.deleted && authorName(sender)) || t('app.accountDeleted');

  const openImage = (index: number) =>
    onPreview({
      images: images.map(({ url }) => ({ url, name: t('app.attachedImage') })),
      index,
    });

  async function handleDownloadFile(event: MouseEvent<HTMLAnchorElement>, file: ChatAttachment) {
    if (!isAttachmentUrlExpiring(file.expiresAt)) return;
    event.preventDefault();
    try {
      const fresh = await refreshPhotos(message);
      const url = fresh.attachments?.find((item) => item.mediaId === file.mediaId)?.url ?? file.url;
      triggerFileDownload(url, file.fileName ?? t('chat.file'));
    } catch {
      toast.error(t('apiState.error'));
    }
  }

  return (
    <ChatMessageRow align={outgoing ? 'end' : 'start'} position={position}>
      <UIContextMenu
        options={options}
        onSelect={selectAction}
        header={
          canReact
            ? (close) => (
                <ChatReactionPicker
                  selected={myEmoji}
                  onPick={(emoji) => {
                    close();
                    react(emoji);
                  }}
                  className="mb-1 border-b border-white-10 pb-1.5"
                />
              )
            : undefined
        }
        align={outgoing ? 'end' : 'start'}
        className="group/message w-fit max-w-[80%] min-w-0"
      >
        <ChatBubble
          variant={outgoing ? 'out' : 'in'}
          tail={endsGroup && !isDeleted}
          className={cn(
            'relative isolate max-w-full min-w-0 ring-inset group-data-menu-open/message:ring-2',
            outgoing ? 'ring-sky' : 'ring-blue',
            photoOnly && 'gap-0 overflow-hidden !p-0',
            isDeleted && 'border-dashed bg-transparent py-2',
            isDeleted && (outgoing ? 'border-blue-40' : 'border-white-20'),
          )}
          meta={
            isDeleted ? null : (
              <div
                className={cn('flex min-h-5 w-full items-end gap-1', photoOnly && 'px-3.5 pb-2')}
              >
                <ChatMessageReactions message={message} outgoing={outgoing} onToggle={react} />
                <span className="ml-auto flex shrink-0 items-center gap-1 self-end">
                  <MessageMeta message={message} outgoing={outgoing} isRead={isRead} />
                </span>
              </div>
            )
          }
        >
          {flash !== undefined && <ChatMessageFlash jump={flash} onEnd={onFlashEnd} />}
          <div className="relative z-[1] flex min-w-0 flex-col gap-1">
            {isDeleted ? (
              <p className="flex items-center gap-1.5 text-detail text-white-60 italic">
                <Ban size={13} aria-hidden="true" />
                {t('chat.messageDeleted')}
              </p>
            ) : null}
            {message.forward && !isDeleted ? <ChatForwardedFrom forward={message.forward} /> : null}
            {message.replyTo && !isDeleted ? (
              <ChatReplyQuote preview={message.replyTo} outgoing={outgoing} />
            ) : null}
            {images.length > 0 ? (
              <ChatMessageImages
                images={images}
                onOpen={openImage}
                onError={() => void refreshPhotos(message).catch(() => undefined)}
                className={photoOnly ? 'mb-0 rounded-none' : undefined}
              />
            ) : null}
            {files.length > 0 ? (
              <div className="flex w-64 max-w-full flex-col gap-1.5">
                {files.map((file) => (
                  <ChatFileChip
                    key={file.mediaId}
                    name={file.fileName ?? t('chat.file')}
                    size={file.size}
                    href={file.url}
                    outgoing={outgoing}
                    onClick={(event) => void handleDownloadFile(event, file)}
                  />
                ))}
              </div>
            ) : null}
            <ChatMessageContent message={message} outgoing={outgoing} />
            {chatMessageBodyVisible(message) ? (
              <p>
                <ChatMessageText body={body!} />
              </p>
            ) : null}
            {message.linkPreview && !isDeleted ? (
              <ChatLinkPreview preview={message.linkPreview} className="mt-1.5 max-w-80" />
            ) : null}
          </div>
        </ChatBubble>
      </UIContextMenu>
      {/* a group names the sender under the last message of a run, as in the app */}
      {isGroup && !outgoing && endsGroup ? (
        <Link
          to="/connections/students/$profileId"
          params={{ profileId: sender.id ?? '' }}
          search={{ studentSearch: undefined }}
          disabled={!sender.id}
          data-ph-capture-attribute-label="Open message sender profile"
          className="mt-1 flex max-w-full min-w-0 items-center gap-1.5 text-micro font-semibold text-secondary focus-visible:outline-2 focus-visible:outline-blue"
        >
          <UIAvatar
            size="sm"
            imgSrc={sender.avatarUrl ?? undefined}
            avatarSymbols={initials(authorName(sender))}
            className="shrink-0 *:size-6"
            aria-hidden="true"
          />
          <UIStaffName staff={sender}>{senderName}</UIStaffName>
        </Link>
      ) : null}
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
    </ChatMessageRow>
  );
});

/** The time, and for your own messages the sending or sent status. */
function MessageMeta({
  message,
  outgoing,
  isRead,
}: {
  message: ChatMessageView;
  outgoing: boolean;
  isRead: boolean;
}) {
  const { t, i18n } = useTranslation();
  const StatusIcon = message.status === 'sending' ? Clock : isRead ? CheckCheck : Check;
  return (
    <>
      <span>
        {message.editedAt
          ? t('chat.editedAt', { time: chatClock(message.createdAt, i18n.language) })
          : chatClock(message.createdAt, i18n.language)}
      </span>
      {outgoing ? (
        <>
          <StatusIcon size={14} className="text-white" aria-hidden="true" />
          <span className="sr-only">
            {message.status === 'sending'
              ? t('chat.sending')
              : isRead
                ? t('chat.read')
                : t('chat.sent')}
          </span>
        </>
      ) : null}
    </>
  );
}
