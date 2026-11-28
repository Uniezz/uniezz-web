import { RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatAttachment } from '@/hooks/useChatAttachments';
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
          'chat-upload-sky h-full rounded-full',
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

/** Over a draft image: the bar while it uploads, or a red frame with Retry when it failed. */
export function ChatUploadState({
  state,
  progress,
  onRetry,
}: {
  state: ChatAttachment['state'];
  progress?: number;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  if (state === 'uploading' || state === 'done') {
    const percent = state === 'done' ? 100 : progress;
    // as in the active sidebar tab, the cat stands inside the end of the fill and walks with it;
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
          label={t('progress.imageUpload')}
          progress={percent}
          className="bg-white-40"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0 size-3 -translate-x-full bg-[url(/app/sidebar-cat.png)] bg-contain bg-bottom bg-no-repeat transition-[left] duration-200 ease-out"
          style={{ left: `max(${percent ?? 0}%, 12px)` }}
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
