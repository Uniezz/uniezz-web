import { X } from 'lucide-react';

import { UIButton } from '@/ui/components';

/** The line over the composer while it answers or edits a message, with a button that stops it. */
export function ChatComposerBar({
  title,
  text,
  cancelLabel,
  onCancel,
}: {
  title: string;
  text: string;
  cancelLabel: string;
  onCancel: () => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 px-4 pt-2 pb-1">
      <div className="flex min-w-0 flex-1 flex-col border-l-2 border-sky pl-2 text-detail">
        <span className="truncate font-semibold text-sky">{title}</span>
        <span className="truncate text-secondary">{text}</span>
      </div>
      <UIButton
        type="button"
        size="icon"
        bg="transparent"
        aria-label={cancelLabel}
        onClick={onCancel}
        className="shrink-0 text-secondary enabled:hover:bg-transparent enabled:hover:text-white"
      >
        <X size={18} aria-hidden="true" />
      </UIButton>
    </div>
  );
}
