import { Link } from '@tanstack/react-router';
import { BookOpen, Newspaper, NotebookPen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ChatSharedCard as ChatSharedCardData } from '@/@types';
import { PreviewStudyFileButton } from '@/components/features/exams/PreviewStudyFileButton';

const CARD_CLASS =
  'relative flex w-53 max-w-full flex-col gap-2 text-left focus-visible:outline-2 focus-visible:outline-blue';

/**
 * A post, course or notes shared into a chat: its image, title and subtitle (the author, the faculty or
 * the course). A click opens the item; one deleted or hidden from the viewer only says so.
 */
export function ChatSharedCard({ card }: { card: ChatSharedCardData }) {
  const { t } = useTranslation();
  if (!card.available) return <p className="text-white-60">{t('chat.cardUnavailable')}</p>;

  const Icon =
    card.itemType === 'post' ? Newspaper : card.itemType === 'course' ? BookOpen : NotebookPen;
  const body = (
    <>
      {card.imageUrl ? (
        <img
          src={card.imageUrl}
          alt=""
          loading="lazy"
          className="aspect-[1.91] w-full rounded-[10px] object-cover"
          onError={(event) => (event.currentTarget.hidden = true)}
        />
      ) : null}
      <span className="flex flex-col gap-0.5">
        <span className="flex items-center gap-1.5 font-semibold">
          <Icon size={14} className="shrink-0" aria-hidden="true" />
          <span className="line-clamp-2 min-w-0">{card.title}</span>
        </span>
        {card.subtitle ? (
          <span className="truncate text-detail text-white-60">{card.subtitle}</span>
        ) : null}
      </span>
    </>
  );

  if (card.itemType === 'post')
    return (
      <Link
        to="/feed/post/$postId"
        params={{ postId: card.itemId }}
        data-ph-capture-attribute-label="Open shared post"
        className={CARD_CLASS}
      >
        {body}
      </Link>
    );
  if (card.itemType === 'course')
    return (
      <Link
        to="/exams/courses/$courseId"
        params={{ courseId: card.itemId }}
        data-ph-capture-attribute-label="Open shared course"
        className={CARD_CLASS}
      >
        {body}
      </Link>
    );
  return (
    <div className={CARD_CLASS}>
      {body}
      <PreviewStudyFileButton
        file={{ id: card.itemId, title: card.title ?? '', type: 'notes' }}
        stretched
      />
    </div>
  );
}
