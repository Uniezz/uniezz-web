import { useTranslation } from 'react-i18next';

import type { ChatMessage } from '@/@types';
import { useChatThreadActions } from '@/hooks';
import { cn } from '@/ui/cn';
import { authorName } from '@/utils';

/** The answered message inside a reply; a click scrolls to it. */
export function ChatReplyQuote({
  preview,
  outgoing,
}: {
  preview: NonNullable<ChatMessage['replyTo']>;
  outgoing: boolean;
}) {
  const { t } = useTranslation();
  const thread = useChatThreadActions();
  const { available, sender, body } = preview;
  const name = sender?.deleted
    ? t('app.accountDeleted')
    : (sender && authorName(sender)) || t('apiState.student');
  return (
    <button
      type="button"
      disabled={!available || !thread}
      data-ph-capture-attribute-label="Open replied message"
      onClick={() => thread?.openMessage(preview.id)}
      className={cn(
        'mb-1 flex w-full min-w-0 flex-col rounded-lg border-l-2 px-2 py-1 text-left text-detail focus-visible:outline-2 focus-visible:outline-blue enabled:cursor-pointer',
        outgoing ? 'border-white bg-white-10' : 'border-sky bg-white-5',
      )}
    >
      {available ? (
        <>
          <span className={cn('truncate font-semibold', outgoing ? 'text-white' : 'text-sky')}>
            {name}
          </span>
          <span className="truncate text-white-80">{body || t('chat.attachment')}</span>
        </>
      ) : (
        <span className="text-white-60 italic">{t('chat.replyUnavailable')}</span>
      )}
    </button>
  );
}
