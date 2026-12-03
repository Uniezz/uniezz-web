import { Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { AppNotification } from '@/@types';
import { useDeleteNotification } from '@/hooks';
import { UIAvatar } from '@/ui/components';
import { authorName, formatCompactNumber, notificationTarget, postDate } from '@/utils';
import type { NotificationEvent } from '@/utils';

/** One notification: who did what, a preview, and when. Opening it removes it from the list. */
export function NotificationRow({
  notification,
  onNavigate,
}: {
  notification: AppNotification & { event: NotificationEvent };
  /** it leaves for the post, course or profile: the panel holding it closes */
  onNavigate?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { mutate: remove } = useDeleteNotification();
  const { id, actor, others, event, preview, updatedAt } = notification;
  const name = authorName(actor) || t('apiState.student');
  const who =
    others > 0
      ? t('notifications.andOthers', {
          name,
          count: others,
          others: formatCompactNumber(others, i18n.resolvedLanguage),
        })
      : name;

  function open() {
    remove(id);
    onNavigate?.();
    const target = notificationTarget(notification);
    if (target.kind === 'post')
      void navigate({ to: '/feed/post/$postId', params: { postId: target.id } });
    else if (target.kind === 'course')
      void navigate({ to: '/exams/courses/$courseId', params: { courseId: target.id } });
    else
      void navigate({
        to: '/connections/students/$profileId',
        params: { profileId: target.id },
        search: { studentSearch: undefined },
      });
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl p-2.5 transition-colors hover:bg-white-5">
      <Link
        to="/connections/students/$profileId"
        params={{ profileId: actor.id }}
        search={{ studentSearch: undefined }}
        aria-label={name}
        onClick={onNavigate}
        data-ph-capture-attribute-label="Open notification student profile"
        className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-blue"
      >
        <UIAvatar
          imgSrc={actor.avatarUrl ?? '/app/avatar.png'}
          alt=""
          className="[&>div]:size-11"
        />
      </Link>
      <button
        type="button"
        data-ph-capture-attribute-label="Open notification"
        onClick={open}
        className="flex min-w-0 flex-1 flex-col gap-0.5 text-left focus-visible:outline-2 focus-visible:outline-blue"
      >
        <span className="line-clamp-2 text-body">{t(`notifications.${event}`, { who })}</span>
        {preview && <span className="line-clamp-2 text-detail text-secondary">{preview}</span>}
        <span className="text-micro text-secondary">
          {postDate({ eventDate: null, createdAt: updatedAt }, i18n.language)}
        </span>
      </button>
    </div>
  );
}
