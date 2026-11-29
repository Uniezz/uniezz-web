import { useFeatureFlagEnabled } from '@posthog/react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

import type { Connection } from '@/@types';
import { useOpenDirectChat } from '@/hooks';
import { UIAvatar } from '@/ui/components';
import { authorName, toast } from '@/utils';

/** The look of the match toast; react-hot-toast takes it with each `toast(…)` call. */
export const MATCH_TOAST_OPTIONS = {
  duration: 8000,
  style: {
    background: 'var(--color-surface)',
    border: '1px solid color-mix(in srgb, var(--color-green) 30%, transparent)',
    borderRadius: 16,
    color: 'white',
  },
};

/**
 * A new mutual connection. With chat on, a click opens the chat with that student: the existing one
 * when a message request already started it, so a match never makes a second chat.
 */
export function MatchToast({
  profile,
  toastId,
}: {
  profile: Connection['profile'];
  toastId: string;
}) {
  const { t } = useTranslation();
  const isChatEnabled = useFeatureFlagEnabled('chat') === true;
  const { openChat } = useOpenDirectChat();
  const name = authorName(profile) || t('apiState.student');
  const handleOpen = () => {
    toast.dismiss(toastId);
    void openChat(profile.id);
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') handleOpen();
  };
  return (
    <div
      // without chat, the toast only announces the match
      {...(isChatEnabled && {
        role: 'button',
        tabIndex: 0,
        'data-ph-capture-attribute-label': 'Open chat with match',
        onClick: handleOpen,
        onKeyDown: handleKeyDown,
      })}
      className="flex w-full items-center gap-3"
    >
      <UIAvatar size="mobileSm" imgSrc={profile.avatarUrl ?? '/app/avatar.png'} alt="" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-green">{t('app.connected')}</span>
        <span className="block truncate text-detail text-white-80">{name}</span>
      </span>
      {isChatEnabled && (
        <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-detail font-semibold text-ink">
          {t('tabs.chat')}
        </span>
      )}
    </div>
  );
}
