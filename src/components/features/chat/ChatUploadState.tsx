import { RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatDraftAttachment } from '@/@types';
import { cn } from '@/ui/cn';
import { UIButton } from '@/ui/components';

/** A thin upload bar. Its fill is the active sidebar tab's night sky. Without `progress`, it pulses. */
export function ChatUploadBar({
  label,
  progress,
  className,
}: {
  label: string;
  progress?: number;
  className?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={progress}
      className={cn('h-1.5 overflow-hidden rounded-full bg-white-20', className)}
    >
      <div
        className={cn(
          'h-full rounded-full bg-white',
          progress === undefined
            ? 'w-1/3 motion-safe:animate-pulse'
            : 'transition-[width] duration-200 ease-out',
        )}
        // a sliver shows before the first bytes are sent
        style={progress === undefined ? undefined : { width: `${Math.max(progress, 4)}%` }}
      />
    </div>
  );
}

/** Over a draft attachment: the bar while it uploads, or a red frame with Retry when it failed. */
export function ChatUploadState({
  state,
  progress,
  isImage = true,
  onRetry,
}: {
  state: ChatDraftAttachment['state'];
  progress?: number;
  isImage?: boolean;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  if (state === 'uploading' || state === 'done') {
    const percent = state === 'done' ? 100 : progress;
    // the full bar stays a moment, so the student sees it reach the end
    return (
      <span
        aria-hidden={state === 'done' || undefined}
        className={cn(
          'pointer-events-none absolute inset-x-2 bottom-2',
          state === 'done' && 'motion-safe:animate-upload-done motion-reduce:hidden',
        )}
      >
        <ChatUploadBar
          label={t(isImage ? 'progress.imageUpload' : 'progress.fileUpload')}
          progress={percent}
          className="bg-white-40"
        />
      </span>
    );
  }
  if (state === 'error') {
    return (
      <UIButton
        size="icon"
        bg="transparent"
        aria-label={t('app.attachmentUploadError')}
        onClick={onRetry}
        className="absolute inset-0 size-auto rounded-xl bg-ink-40 ring-2 ring-danger ring-inset enabled:hover:bg-ink-40"
      >
        <RotateCw size={18} aria-hidden="true" />
      </UIButton>
    );
  }
  return null;
}
