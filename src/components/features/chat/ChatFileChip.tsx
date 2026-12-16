import { Download, FileText } from 'lucide-react';
import type { MouseEventHandler } from 'react';

import { cn } from '@/ui/cn';
import { formatFileSize } from '@/utils';

export type ChatFileChipProps = {
  name: string;
  size: number;
  /** When set, renders a download link instead of a static draft chip. */
  href?: string;
  /** Matches incoming vs. outgoing bubble contrast when rendered inside a message. */
  outgoing?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  className?: string;
};

export function ChatFileChip({
  name,
  size,
  href,
  outgoing = false,
  onClick,
  className,
}: ChatFileChipProps) {
  const mutedText = outgoing ? 'text-white-80' : 'text-secondary';
  const body = (
    <>
      <FileText size={22} className="shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-label font-semibold">{name}</span>
        <span className={cn('block text-caption', mutedText)}>{formatFileSize(size)}</span>
      </span>
      {href ? (
        <Download size={16} className={cn('shrink-0', mutedText)} aria-hidden="true" />
      ) : null}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        download={name}
        target="_blank"
        rel="noopener noreferrer"
        data-ph-capture-attribute-label="Download chat file"
        onClick={onClick}
        className={cn(
          'flex min-w-0 items-center gap-2.5 rounded-xl p-2 text-left transition-colors',
          outgoing
            ? 'bg-white-10 hover:bg-white-20 focus-visible:outline-2 focus-visible:outline-white'
            : 'bg-white-5 hover:bg-white-10 focus-visible:outline-2 focus-visible:outline-blue',
          className,
        )}
      >
        {body}
      </a>
    );
  }

  return (
    <span className={cn('flex min-w-0 items-center gap-2.5 rounded-xl bg-white-10 p-2', className)}>
      {body}
    </span>
  );
}
