import { useLocation, useNavigate } from '@tanstack/react-router';
import { Check, Eye, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReportItemProps } from '@/@types';
import { useDismissReport, useMyProfile, useRemoveContent, useReviewReport } from '@/hooks';
import {
  UIButton,
  UICard,
  UICardContent,
  UICardDescription,
  UICardFooter,
  UICardHeader,
  UICardTitle,
  UITags,
  UITooltip,
} from '@/ui/components';
import {
  isAdmin,
  isRemovableTarget,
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

/** One pending report with the decisions a moderator can make on it. */
export function ReportItem({ report }: ReportItemProps) {
  const { t, i18n } = useTranslation();
  const { data: me } = useMyProfile();
  const { mutateAsync: review, isPending: isReviewing } = useReviewReport();
  const { mutateAsync: dismiss, isPending: isDismissing } = useDismissReport();
  const { mutateAsync: removeContent } = useRemoveContent();
  const navigate = useNavigate();
  const href = useLocation({ select: (location) => location.href });
  const { targetType, targetId, snapshot } = report;
  const postId =
    targetType === 'post' ? targetId : typeof snapshot.postId === 'string' && snapshot.postId;
  const courseId =
    targetType === 'course' ? targetId : typeof snapshot.courseId === 'string' && snapshot.courseId;
  const profileId = reportProfileId(report);
  const canOpen = Boolean(postId || courseId || profileId);
  // Only admins may remove a whole course, with every student's files on it.
  const canRemove = isRemovableTarget(targetType) && (targetType !== 'course' || isAdmin(me));
  const busy = isReviewing || isDismissing;
  const preview = snapshotPreview(report.snapshot);
  const { heading, body, tags, photos } = preview;
  const hasPreview = snapshotHasPreview(preview);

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

  async function settle(action: (id: string) => Promise<unknown>, success: string) {
    try {
      await action(report.id);
      toast.success(success);
    } catch {
      toast.error(t('apiState.error'));
    }
  }

  return (
    <UICard size="compact" className="rounded-programme bg-card">
      <UICardHeader>
        <UICardTitle as="h3" className="text-section font-semibold">
          {[t(reportTargetLabel(targetType)), t(reportReasonLabel(report.reason))].join(' · ')}
        </UICardTitle>
        <UICardDescription>
          {dateFormatter(i18n.resolvedLanguage, {
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date(report.createdAt))}
        </UICardDescription>
      </UICardHeader>
      <UICardContent className="space-y-3">
        {report.details && (
          <p className="whitespace-pre-line text-white-80">
            <span className="text-secondary">{t('moderation.details')}: </span>
            {report.details}
          </p>
        )}
        {hasPreview ? (
          <blockquote className="space-y-2 border-l-2 border-white-20 pl-4">
            {heading && <p className="font-semibold wrap-anywhere text-white">{heading}</p>}
            {body && <p className="wrap-anywhere whitespace-pre-line text-white-80">{body}</p>}
            {photos > 0 && (
              <p className="text-detail text-secondary">
                {t('chat.photo')} × {photos}
              </p>
            )}
            <UITags tags={tags} />
          </blockquote>
        ) : profileId ? (
          <p className="text-detail text-secondary">{t('moderation.snapshotOpenProfileHint')}</p>
        ) : (
          <p className="text-detail text-secondary">{t('moderation.noSnapshot')}</p>
        )}
      </UICardContent>
      <UICardFooter className="flex flex-wrap items-center justify-end gap-1 border-t border-border pt-3">
        {canOpen && (
          <UITooltip content={t('moderation.openContent')}>
            <UIButton
              bg="plain"
              size="icon"
              aria-label={t('moderation.openContent')}
              onClick={() => void openContent()}
            >
              <Eye className="size-5" aria-hidden="true" />
            </UIButton>
          </UITooltip>
        )}
        <UITooltip content={t('moderation.dismiss')}>
          <UIButton
            bg="plain"
            size="icon"
            aria-label={t('moderation.dismiss')}
            disabled={busy}
            onClick={() => void settle(dismiss, t('moderation.dismissed'))}
          >
            <X className="size-5" aria-hidden="true" />
          </UIButton>
        </UITooltip>
        <UITooltip content={t('moderation.review')}>
          <UIButton
            bg="plain"
            size="icon"
            aria-label={t('moderation.review')}
            disabled={busy}
            onClick={() => void settle(review, t('moderation.reviewed'))}
          >
            <Check className="size-5" aria-hidden="true" />
          </UIButton>
        </UITooltip>
        {canRemove && (
          <ConfirmActionButton
            label={t('moderation.remove')}
            description={t('moderation.removeDescription')}
            success={t('moderation.removed')}
            askGround
            onConfirm={(decision) => removeContent({ type: targetType, id: targetId, ...decision })}
            icon={Trash2}
            danger
          />
        )}
        {report.targetAuthorId && <BanButton userId={report.targetAuthorId} iconOnly />}
      </UICardFooter>
    </UICard>
  );
}
