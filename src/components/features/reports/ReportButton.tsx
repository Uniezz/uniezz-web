import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FlagTriangleRight } from 'lucide-react';

import { UIButton } from '@/ui/components';
import { ReportDialog, type ReportTargetType } from './ReportDialog';

export function ReportButton({
  targetType,
  targetId,
  compact = false,
  danger = false,
  placement,
  renderTrigger,
  onSent,
}: {
  targetType: ReportTargetType;
  targetId: string;
  compact?: boolean;
  danger?: boolean;
  /** `bottom`: the mobile app's ReportSheet on a phone. */
  placement?: 'center' | 'bottom';
  /** Replaces the default button; gets the report's accessible name and the opener. */
  renderTrigger?: (props: { label: string; onOpen: () => void }) => ReactNode;
  /** Runs after the report is sent, such as refetching the deck. */
  onSent?: () => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const openDialog = () => setOpen(true);
  const closeDialog = () => setOpen(false);
  const label =
    targetType === 'post'
      ? t('report.post')
      : targetType === 'comment' || targetType === 'course_comment'
        ? t('report.comment')
        : targetType === 'professor_review'
          ? t('report.review')
          : targetType === 'course'
            ? t('report.course')
            : targetType === 'file'
              ? t('report.material')
              : targetType === 'candidate'
                ? t('report.candidate')
                : targetType === 'message'
                  ? t('report.message')
                  : t('report.user');

  return (
    <>
      {renderTrigger ? (
        renderTrigger({ label, onOpen: openDialog })
      ) : (
        <UIButton
          bg="transparent"
          size="pill"
          className={
            compact
              ? 'min-h-0 gap-1.5 rounded-full border border-danger/25 bg-danger-soft py-1 pr-2.5 pl-2 text-micro font-semibold text-danger backdrop-blur-md enabled:hover:border-danger/50 enabled:hover:bg-danger/25'
              : `min-h-0 gap-1 border-0 p-0 whitespace-nowrap ${danger ? 'text-danger/70 enabled:hover:text-danger' : 'text-secondary enabled:hover:text-white'} enabled:hover:bg-transparent`
          }
          // The button sits next to what it reports, so it only says "Report"; the full name stays for screen readers.
          aria-label={label}
          onClick={openDialog}
        >
          <FlagTriangleRight className="size-3.5" aria-hidden="true" />
          {t('report.action')}
        </UIButton>
      )}
      <ReportDialog
        open={open}
        onClose={closeDialog}
        title={label}
        targetType={targetType}
        targetId={targetId}
        placement={placement}
        onSent={onSent}
      />
    </>
  );
}
