import { BellOff, Pin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation } from '@/@types';
import { useChatTyping, useConversationMenu } from '@/hooks';
import { cn } from '@/ui/cn';
import { UIAvatar, UIContextMenu } from '@/ui/components';
import {
  appChatTime,
  chatAvatar,
  chatMessageText,
  chatTitle,
  initials,
  unreadBadge,
} from '@/utils';
import { ChatConfirm } from './ChatConfirm';
import { ChatDraftPreview } from './ChatDraftPreview';

/**
 * One chat in the list, on a desktop and a phone: the avatar, the name and time, then the preview and
 * unread badge. Right-click or a long press opens its menu.
 */
export function ConversationRow({
  conversation,
  isSelected = false,
  onOpen,
}: {
  conversation: ChatConversation;
  /** The open chat: highlighted, and shows its last message, as its draft is in the message field. */
  isSelected?: boolean;
  onOpen: (id: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const { options, selectAction, confirming, setConfirming, confirm, isConfirmPending } =
    useConversationMenu(conversation);
  const { lastMessage, unreadCount, pinned, muted, presence } = conversation;
  const isTyping = useChatTyping(conversation.id).length > 0;
  const title = chatTitle(conversation, t('app.accountDeleted'));
  const preview = lastMessage ? chatMessageText(lastMessage, t) : '';
  const handleClick = () => onOpen(conversation.id);
  return (
    <>
      <UIContextMenu options={options} onSelect={selectAction} align="end">
        <button
          type="button"
          data-ph-capture-attribute-label="Open conversation"
          aria-current={isSelected ? 'true' : undefined}
          onClick={handleClick}
          className={cn(
            'flex w-full items-center gap-3 rounded-2xl border border-transparent p-2.5 text-left transition-colors hover:bg-white-5 focus-visible:outline-2 focus-visible:outline-blue active:opacity-80 max-lg:rounded-none max-lg:px-0',
            isSelected &&
              'border-white-10 bg-white-10 max-lg:border-transparent max-lg:bg-transparent',
          )}
        >
          <span className="relative shrink-0">
            <UIAvatar
              imgSrc={chatAvatar(conversation)}
              avatarSymbols={initials(title)}
              alt=""
              className="max-lg:*:size-12"
            />
            {presence?.online && (
              <span
                aria-label={t('chat.online')}
                className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-ink bg-green"
              />
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.75">
            <span className="flex items-center gap-2">
              <strong className="min-w-0 truncate text-body font-semibold max-lg:text-base">
                {title}
              </strong>
              {muted && (
                <BellOff
                  size={14}
                  className="shrink-0 text-secondary"
                  aria-label={t('chat.muted')}
                />
              )}
              <span className="flex-1" />
              <span className="shrink-0 text-detail text-secondary">
                {appChatTime(lastMessage?.createdAt ?? conversation.createdAt, i18n.language)}
              </span>
            </span>
            <span className="flex min-h-5 items-center gap-2">
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-label',
                  unreadCount > 0 ? 'text-white' : 'text-secondary',
                )}
              >
                {isTyping ? (
                  <span className="text-sky">{t('chat.typing')}</span>
                ) : isSelected ? (
                  preview
                ) : (
                  <ChatDraftPreview conversationId={conversation.id}>{preview}</ChatDraftPreview>
                )}
              </span>
              {unreadCount > 0 ? (
                <span
                  className={cn(
                    'shrink-0 rounded-full px-1.75 py-px text-micro font-semibold',
                    muted ? 'bg-white-20' : 'bg-blue',
                  )}
                >
                  {unreadBadge(unreadCount)}
                </span>
              ) : (
                pinned && (
                  <Pin
                    size={14}
                    className="shrink-0 text-secondary"
                    aria-label={t('chat.pinned')}
                  />
                )
              )}
            </span>
          </span>
        </button>
      </UIContextMenu>
      <ChatConfirm
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={confirming === 'leave' ? t('chat.leaveGroupTitle') : t('chat.deleteForBothTitle')}
        description={
          confirming === 'leave'
            ? t('chat.leaveGroupDescription')
            : t('chat.deleteForBothDescription', { name: title })
        }
        confirmLabel={confirming === 'leave' ? t('chat.leaveGroup') : t('chat.deleteForBoth')}
        onConfirm={confirm}
        isPending={isConfirmPending}
      />
    </>
  );
}
