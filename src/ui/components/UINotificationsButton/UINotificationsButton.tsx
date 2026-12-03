import { Link } from '@tanstack/react-router';
import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useHasNotifications } from '@/hooks/useNotifications';
import { cn } from '../../cn';

export type UINotificationsLinkProps = {
  /** `glass`: the phone header's 44px glass button; `plain`: a bare icon, as beside the sidebar's name. */
  appearance?: 'glass' | 'plain';
  className?: string;
};

/** Opens the notifications; a blue dot shows while there are any, as in the app. */
export const UINotificationsLink = ({
  appearance = 'plain',
  className,
}: UINotificationsLinkProps) => {
  const { t } = useTranslation();
  const hasNew = useHasNotifications();
  const label = hasNew
    ? `${t('notifications.title')}, ${t('notifications.new')}`
    : t('notifications.title');
  return (
    <Link
      to="/notifications"
      aria-label={label}
      title={t('notifications.title')}
      data-ph-capture-attribute-label="Open notifications"
      className={cn(
        'relative flex shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:outline-blue',
        appearance === 'glass'
          ? 'size-11 rounded-xl text-white-80 glass'
          : 'size-9 rounded-full text-secondary transition-colors hover:bg-white-5 hover:text-white',
        className,
      )}
      activeProps={{ className: 'text-white' }}
    >
      <Bell size={18} aria-hidden="true" />
      {hasNew && (
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 size-2 rounded-full border border-ink bg-blue"
        />
      )}
    </Link>
  );
};
