import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ChatMessageView, ChatPoll } from '@/@types';
import { useVoteChatPoll } from '@/hooks';
import { cn } from '@/ui/cn';
import { formatCompactNumber } from '@/utils';

/**
 * A poll: its question, how it works, and the options. A click votes at once (one option, or a set
 * when several may be picked; the chosen one again takes it back). The shares show once the viewer
 * voted or the poll closed, so they do not sway the vote, but keep their place so the card never resizes.
 */
export function ChatPollCard({
  message,
  poll,
  outgoing,
}: {
  message: ChatMessageView;
  poll: ChatPoll;
  /** on my blue bubble the bars are white */
  outgoing: boolean;
}) {
  const { t, i18n } = useTranslation();
  const { mutate: vote } = useVoteChatPoll(message);
  const myVote = poll.myVote ?? [];
  // a poll still on its way has no id the API knows
  const isDisabled = poll.closed || message.status === 'sending';
  const isShown = myVote.length > 0 || poll.closed;
  const kind = [
    t(poll.anonymous ? 'chat.pollAnonymousKind' : 'chat.pollPublicKind'),
    poll.multipleChoice ? t('chat.pollMultipleKind') : null,
    poll.closed ? t('chat.pollClosed') : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex w-58 max-w-full flex-col gap-3.5">
      <div>
        <p className="font-semibold">{poll.question}</p>
        <p className="text-micro text-white-60">{kind}</p>
      </div>
      <div
        role={poll.multipleChoice ? 'group' : 'radiogroup'}
        aria-label={poll.question}
        className="flex flex-col gap-3.5"
      >
        {(poll.options ?? []).map((option) => {
          const isChosen = myVote.includes(option.id);
          const share = poll.totalVoters ? Math.round((option.votes / poll.totalVoters) * 100) : 0;
          const pick = () =>
            vote(
              poll.multipleChoice
                ? isChosen
                  ? myVote.filter((id) => id !== option.id)
                  : [...myVote, option.id]
                : isChosen
                  ? []
                  : [option.id],
            );
          return (
            <button
              key={option.id}
              type="button"
              role={poll.multipleChoice ? 'checkbox' : 'radio'}
              aria-checked={isChosen}
              aria-label={`${option.text}, ${t('chat.pollVotes', { count: option.votes })}`}
              disabled={isDisabled}
              onClick={pick}
              data-ph-capture-attribute-label="Vote in chat poll"
              className="flex flex-col gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-blue disabled:cursor-default"
            >
              <span className="flex w-full items-center gap-2">
                <span
                  className={cn(
                    'grid size-4.5 shrink-0 place-items-center border-[1.5px]',
                    poll.multipleChoice ? 'rounded-[5px]' : 'rounded-full',
                    isChosen ? 'border-white bg-white-20' : 'border-white-40',
                  )}
                  aria-hidden="true"
                >
                  {isChosen ? <Check size={12} /> : null}
                </span>
                <span className="min-w-0 flex-1 text-detail break-words">{option.text}</span>
                <span
                  className={cn(
                    'text-detail font-semibold transition-opacity motion-reduce:transition-none',
                    !isShown && 'opacity-0',
                  )}
                  aria-hidden="true"
                >
                  {share}%
                </span>
              </span>
              <span
                className="h-1 w-full overflow-hidden rounded-full bg-white-10"
                aria-hidden="true"
              >
                <span
                  className={cn(
                    'block h-full origin-left transition-transform duration-350 ease-out motion-reduce:transition-none',
                    outgoing ? 'bg-white' : 'bg-blue',
                  )}
                  style={{ transform: `scaleX(${isShown ? share / 100 : 0})` }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-micro text-white-60">
        {poll.totalVoters
          ? t('chat.pollVoters', {
              count: poll.totalVoters,
              formatted: formatCompactNumber(poll.totalVoters, i18n.language),
            })
          : t('chat.pollNoVoters')}
      </p>
    </div>
  );
}
