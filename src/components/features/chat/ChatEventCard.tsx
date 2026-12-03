import { CalendarDays, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ChatEvent, ChatMessageView } from '@/@types';
import { useAnswerChatEvent } from '@/hooks';
import { UIChip } from '@/ui/components/UIChip';
import { cn } from '@/ui/cn';
import { CHAT_EVENT_ANSWERS, dateFormatter, formatCompactNumber } from '@/utils';

/**
 * An event in a group chat: when and where, how many are going, and the viewer's answer. A click
 * answers at once; the chosen answer again takes it back. A canceled or ended event only shows its result.
 */
export function ChatEventCard({
  message,
  event,
  outgoing,
}: {
  message: ChatMessageView;
  event: ChatEvent;
  /** on my blue bubble the chips read like the app's, not as sheet filters */
  outgoing?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const { mutate: answer } = useAnswerChatEvent(message);
  const isClosed = Boolean(event.canceledAt) || event.ended;
  const when = dateFormatter(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(event.startsAt),
  );

  return (
    <div className="flex w-58 max-w-full flex-col gap-1.5">
      <p className="flex items-center gap-1.5 font-semibold">
        <CalendarDays size={16} className="shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words">{event.title}</span>
      </p>
      <p className="text-detail text-white-60">{when}</p>
      {event.place ? (
        <p className="flex items-center gap-1.5 text-detail text-white-60">
          <MapPin size={14} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">{event.place}</span>
        </p>
      ) : null}
      {isClosed ? (
        <p className="text-detail font-semibold">
          {t(event.canceledAt ? 'chat.eventCanceled' : 'chat.eventEnded')}
        </p>
      ) : null}
      <p className="text-micro text-white-60">
        {t('chat.eventCounts', {
          going: formatCompactNumber(event.going, i18n.language),
          maybe: formatCompactNumber(event.maybe, i18n.language),
        })}
      </p>
      {/* an event still on its way takes answers once stored */}
      {isClosed || message.status === 'sending' ? null : (
        <div className="mt-0.5 flex flex-wrap gap-1.5">
          {CHAT_EVENT_ANSWERS.map(([value, label]) => {
            const isChosen = event.myAnswer === value;
            return (
              <UIChip
                key={value}
                selected={isChosen}
                onClick={() => answer(isChosen ? null : value)}
                data-ph-capture-attribute-label="Answer chat event"
                className={cn(
                  'px-3 py-1.5 max-lg:px-3 max-lg:py-1.5',
                  outgoing &&
                    !isChosen &&
                    'border-white-40 bg-white-5 text-white-80 enabled:hover:bg-white-10 enabled:hover:text-white',
                )}
              >
                {t(label)}
              </UIChip>
            );
          })}
        </div>
      )}
    </div>
  );
}
