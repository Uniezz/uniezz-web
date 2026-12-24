import { useLocation, useNavigate } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { ReportItemProps } from '@/@types';
import { useDismissReport, useMyProfile, useRemoveContent, useReviewReport } from '@/hooks';
import { UIButton, UICard, UITags } from '@/ui/components';
import {
  can,
  isRemovableTarget,
  moderationErrorMessage,
  reportGround,
  reportProfileId,
  reportReasonLabel,
  reportTargetLabel,
  snapshotHasPreview,
  snapshotPreview,
  toast,
  dateFormatter,
} from '@/utils';
import { BanButton } from './BanButton';
import { ConfirmActionButton } from './ConfirmActionButton';
import { ModerationStudent } from './ModerationStudent';

/** The card of the queue row `step` rows away (Virtuoso marks each row with data-index), if it is rendered. */
function siblingCard(card: HTMLElement, step: 1 | -1) {
  const row = card.closest('[data-index]');
  const sibling = step === 1 ? row?.nextElementSibling : row?.previousElementSibling;
  return sibling?.querySelector<HTMLElement>('[data-report-card]') ?? null;
}

/** One pending report with the decisions a moderator can make on it; focused, it takes J/K, D, R and O. */
export function ReportItem({ report }: ReportItemProps) {
  const { t, i18n } = useTranslation();
  const { data: me } = useMyProfile();
  const { mutateAsync: review, isPending: isReviewing } = useReviewReport();
  const { mutateAsync: dismiss, isPending: isDismissing } = useDismissReport();
  const { mutateAsync: removeContent } = useRemoveContent();
  const navigate = useNavigate();
  const href = useLocation({ select: (location) => location.href });
  const cardRef = useRef<HTMLDivElement>(null);
  const { targetType, targetId, snapshot } = report;
  const postId =
    targetType === 'post' ? targetId : typeof snapshot.postId === 'string' && snapshot.postId;
  const courseId =
    targetType === 'course' ? targetId : typeof snapshot.courseId === 'string' && snapshot.courseId;
  const profileId = reportProfileId(report);
  const canOpen = Boolean(postId || courseId || profileId);
  // Only admins may remove a whole course, with every student's files on it.
  const canRemove =
    isRemovableTarget(targetType) && (targetType !== 'course' || can(me, 'courses'));
  const busy = isReviewing || isDismissing;
  const preview = snapshotPreview(report.snapshot);
  const { heading, body, tags, photos } = preview;
  const hasPreview = snapshotHasPreview(preview);
  const ground = reportGround(report.reason);
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  // Where a moderator can see the reported content, when the app has a page for it.
  function openContent() {
    if (postId)
      return navigate({ to: '/feed/post/$postId', params: { postId }, search: { postFrom: href } });
    if (courseId)
      return navigate({
        to: '/exams/courses/$courseId',
        params: { courseId },
        search: { tab: 'reviews', courseFrom: href },
      });
    if (!profileId) return;
    return navigate({
      to: '/connections/students/$profileId',
      params: { profileId },
      search: { studentSearch: undefined, from: href },
    });
  }

  async function settle(action: (id: string) => Promise<unknown>, label: string, success: string) {
    // The settled card leaves the queue, so focus moves on to the next one instead of the page.
    const card = cardRef.current;
    const next = card && (siblingCard(card, 1) ?? siblingCard(card, -1));
    try {
      await action(report.id);
      toast.success(success);
      next?.focus();
    } catch (error) {
      toast.error(moderationErrorMessage(error, label, t));
    }
  }

  const dismissReport = () => settle(dismiss, t('moderation.dismiss'), t('moderation.dismissed'));
  const reviewReport = () => settle(review, t('moderation.review'), t('moderation.reviewed'));

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    // Only on the card itself, so buttons and links inside keep their own keys.
    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey)
      return;
    const key = event.key.toLowerCase();
    if (key === 'j' || key === 'k') siblingCard(event.currentTarget, key === 'j' ? 1 : -1)?.focus();
    else if (key === 'd' && !busy) void dismissReport();
    else if (key === 'r' && !busy) void reviewReport();
    else if (key === 'o' && canOpen) void openContent();
    else return;
    event.preventDefault();
  }

  return (
    <UICard
      size="compact"
      ref={cardRef}
      tabIndex={0}
      data-report-card
      aria-keyshortcuts="J K D R O"
      aria-label={t(reportTargetLabel(targetType))}
      onKeyDown={handleKey}
      className="gap-3 rounded-2xl bg-card px-4 outline-none focus-visible:border-ring"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h3 className="text-body font-semibold">
            {[t(reportTargetLabel(targetType)), t(reportReasonLabel(report.reason))].join(' · ')}
          </h3>
          <div className="flex min-w-0 items-center gap-3 text-detail text-secondary">
            {report.targetAuthorId && <ModerationStudent userId={report.targetAuthorId} />}
            <span className="shrink-0">{formatDate.format(new Date(report.createdAt))}</span>
          </div>
        </div>
        {canOpen && (
          <UIButton bg="transparent" size="sm" onClick={() => void openContent()}>
            {t('moderation.openContent')}
          </UIButton>
        )}
      </header>
      {hasPreview ? (
        <div className="space-y-2 rounded-xl bg-white-5 p-3">
          {heading && <p className="font-semibold wrap-anywhere text-white">{heading}</p>}
          {body && <p className="wrap-anywhere whitespace-pre-line text-white-80">{body}</p>}
          {/* only a reported meetup has a start */}
          {typeof snapshot.startsAt === 'string' && (
            <p className="text-detail text-secondary">
              {formatDate.format(new Date(snapshot.startsAt))}
            </p>
          )}
          {photos > 0 && (
            <p className="text-detail text-secondary">
              {t('chat.photo')} × {photos}
            </p>
          )}
          <UITags tags={tags} />
        </div>
      ) : profileId ? (
        <p className="text-detail text-secondary">{t('moderation.snapshotOpenProfileHint')}</p>
      ) : (
        <p className="text-detail text-secondary">{t('moderation.noSnapshot')}</p>
      )}
      {report.details && (
        <p className="text-detail whitespace-pre-line text-secondary">
          {t('moderation.details')}: {report.details}
        </p>
      )}
      <footer className="flex flex-wrap items-center gap-2">
        <UIButton
          bg="secondary"
          size="sm"
          aria-keyshortcuts="D"
          disabled={busy}
          onClick={() => void dismissReport()}
        >
          {t('moderation.dismiss')}
        </UIButton>
        <UIButton
          bg="secondary"
          size="sm"
          aria-keyshortcuts="R"
          disabled={busy}
          onClick={() => void reviewReport()}
        >
          {t('moderation.review')}
        </UIButton>
        <div className="ml-auto flex items-center gap-4">
          {canRemove && (
            <ConfirmActionButton
              label={t('moderation.remove')}
              description={t('moderation.removeDescription')}
              success={t('moderation.removed')}
              askGround
              defaultGround={ground}
              onConfirm={(decision) =>
                removeContent({ type: targetType, id: targetId, ...decision })
              }
              icon={Trash2}
              inline
              danger
            />
          )}
          {report.targetAuthorId && can(me, 'bans') && (
            <BanButton userId={report.targetAuthorId} defaultGround={ground} inline />
          )}
        </div>
      </footer>
    </UICard>
  );
}
