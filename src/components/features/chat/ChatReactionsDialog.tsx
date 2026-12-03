import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatMessage, ChatReactionEmoji } from '@/@types';
import { useChatReactions, useEndReached } from '@/hooks';
import { UIAvatar, UIDialog, UIEmpty, UIQueryError, UIUniversityLogo } from '@/ui/components';
import { authorName, shownChatReactions } from '@/utils';
import { ChatReaction } from './ChatReaction';

/** Who reacted to a message, latest first, with a chip per emoji to keep one. */
export function ChatReactionsDialog({
  message,
  open,
  onOpenChange,
}: {
  message: ChatMessage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const [emoji, setEmoji] = useState<ChatReactionEmoji>();
  const reactions = shownChatReactions(message);
  const total = reactions.reduce((sum, { count }) => sum + count, 0);

  return (
    <UIDialog
      open={open}
      onOpenChange={onOpenChange}
      placement="bottom"
      title={t('chat.reactions')}
      className="max-lg:rounded-t-feature max-lg:px-4"
    >
      <div className="flex flex-wrap gap-1.5 pb-3">
        <ChatReaction
          emoji={t('app.all')}
          count={total}
          selected={!emoji}
          aria-label={`${t('app.all')} ${total}`}
          onClick={() => setEmoji(undefined)}
        />
        {reactions.map((reaction) => (
          <ChatReaction
            key={reaction.emoji}
            emoji={reaction.emoji}
            count={reaction.count}
            selected={reaction.emoji === emoji}
            aria-label={`${reaction.emoji} ${reaction.count}`}
            onClick={() => setEmoji(reaction.emoji as ChatReactionEmoji)}
          />
        ))}
      </div>
      {open && <ReactionList messageId={message.id} emoji={emoji} />}
    </UIDialog>
  );
}

function ReactionList({ messageId, emoji }: { messageId: string; emoji?: ChatReactionEmoji }) {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useChatReactions(messageId, emoji);
  const endRef = useEndReached<HTMLLIElement>(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  });
  const items = data?.pages.flatMap((page) => page.items ?? []) ?? [];

  if (isError) return <UIQueryError retry={() => void refetch()} />;
  if (!isPending && items.length === 0) return <UIEmpty />;
  return (
    <ul className="flex max-h-[50dvh] flex-col overflow-y-auto" aria-busy={isPending}>
      {items.map(({ student, emoji: reacted }) => (
        <li key={student.id ?? reacted}>
          <Link
            to="/connections/students/$profileId"
            params={{ profileId: student.id ?? '' }}
            search={{ studentSearch: undefined }}
            disabled={!student.id}
            data-ph-capture-attribute-label="Open reacting student profile"
            className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white-5 focus-visible:outline-2 focus-visible:outline-blue"
          >
            <UIAvatar
              size="sm"
              imgSrc={student.avatarUrl ?? '/app/avatar.png'}
              alt=""
              className="shrink-0"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold">
                {student.deleted ? t('app.accountDeleted') : authorName(student)}
              </span>
              {student.universityId && (
                <span className="flex items-center gap-1.5 text-detail text-secondary">
                  <UIUniversityLogo universityId={student.universityId} size="xs" />
                  {student.universityId.toUpperCase()}
                </span>
              )}
            </span>
            <span className="text-xl" aria-hidden="true">
              {reacted}
            </span>
          </Link>
        </li>
      ))}
      <li ref={endRef} aria-hidden="true" />
    </ul>
  );
}
