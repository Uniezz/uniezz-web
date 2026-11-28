import { useTranslation } from 'react-i18next';

import type { ChatConversation } from '@/@types';
import { useConversationMenu } from '@/hooks';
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
import { ChatDraftPreview } from './ChatDraftPreview';

/**
 * One chat in the list, on a desktop and a phone: the avatar, the name and time, then the preview and
 * unread badge. Right-click, a long press or the More button opens its menu.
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
  const { options, selectAction } = useConversationMenu(conversation);
  const { lastMessage, unreadCount } = conversation;
  const title = chatTitle(conversation, t('app.accountDeleted'));
  const preview = lastMessage ? chatMessageText(lastMessage, t) : '';
  const handleClick = () => onOpen(conversation.id);
  return (
    <UIContextMenu
      options={options}
      onSelect={selectAction}
      align="end"
      moreLabel={t('app.moreOptions')}
    >
      <button
        type="button"
        data-ph-capture-attribute-label="Open conversation"
        aria-label={title}
        aria-current={isSelected ? 'true' : undefined}
        onClick={handleClick}
        className={cn(
          'flex w-full items-center gap-3 rounded-2xl border border-transparent p-2.5 text-left transition-colors hover:bg-white-5 focus-visible:outline-2 focus-visible:outline-blue active:opacity-80 max-lg:rounded-none max-lg:px-0',
          isSelected &&
            'border-white-10 bg-white-10 max-lg:border-transparent max-lg:bg-transparent',
        )}
      >
        <UIAvatar
          imgSrc={chatAvatar(conversation)}
          avatarSymbols={initials(title)}
          alt=""
          className="shrink-0 max-lg:*:size-12"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.75">
          <span className="flex items-center gap-2">
            <strong className="min-w-0 flex-1 truncate text-body font-semibold max-lg:text-base">
              {title}
            </strong>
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
              {isSelected ? (
                preview
              ) : (
                <ChatDraftPreview conversationId={conversation.id}>{preview}</ChatDraftPreview>
              )}
            </span>
            {unreadCount > 0 && (
              <span className="shrink-0 rounded-full bg-blue px-1.75 py-px text-micro font-semibold">
                {unreadBadge(unreadCount)}
              </span>
            )}
          </span>
        </span>
      </button>
    </UIContextMenu>
  );
}
