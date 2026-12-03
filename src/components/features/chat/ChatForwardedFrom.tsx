import { Forward } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatMessage } from '@/@types';
import { authorName } from '@/utils';

/** The "Forwarded from" line at the top of a forwarded message. */
export function ChatForwardedFrom({ forward }: { forward: NonNullable<ChatMessage['forward']> }) {
  const { t } = useTranslation();
  const name = forward.sender && !forward.sender.deleted && authorName(forward.sender);
  return (
    <p className="mb-1 flex min-w-0 items-center gap-1 text-detail text-white-80 italic">
      <Forward size={13} aria-hidden="true" className="shrink-0" />
      <span className="truncate">
        {name ? t('chat.forwardedFrom', { name }) : t('chat.forwarded')}
      </span>
    </p>
  );
}
