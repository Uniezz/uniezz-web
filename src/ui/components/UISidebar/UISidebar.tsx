import { UIWordmark } from '../UIWordmark';
import { Link } from '@tanstack/react-router';
import { type ComponentProps, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../cn';
import { UICoin } from '../UICoin';
import { formatCompactNumber } from '@/utils/numberFormat';
import { UINavItem } from '../UINavItem';
import { getNavigationGroups, isAdmin } from '@/utils';
import { useChatUnread, useMyProfile } from '@/hooks';
import { useFeatureFlagEnabled } from '@posthog/react';
import { sidebarStyles, sidebarGroupStyles, sidebarUserStyles } from './variants';
export type UISidebarProps = ComponentProps<'aside'> & {
  /** `coins`: the student's Uniezz coin balance, shown beside their name. */
  user: { initials: string; name: string; meta: string; avatar?: string; coins?: number };
  counts?: Record<string, number>;
  /** Beside the app's name, such as the notifications bell. */
  brandAction?: ReactNode;
};
export function UISidebar({ user, counts, brandAction, className, ...props }: UISidebarProps) {
  const { t, i18n } = useTranslation();
  const { data: me } = useMyProfile();
  const chatEnabled = useFeatureFlagEnabled('chat') === true;
  // read here, so its 30-second poll re-renders only the sidebar, not the page beside it
  const { data: unread } = useChatUnread(chatEnabled);
  const navCounts: Record<string, number> = { ...counts, '/chat': unread?.totalUnread ?? 0 };
  return (
    <aside className={cn(sidebarStyles(), className)} {...props}>
      <div className="mb-5.5 flex items-center justify-between pr-1 pl-2.5">
        <Link
          to="/moderation"
          data-ph-capture-attribute-label={t('common.appName')}
          aria-label={t('common.appName')}
          className="text-lg font-semibold tracking-[-0.6px]"
        >
          <UIWordmark />
        </Link>
        {brandAction}
      </div>
      <nav aria-label={t('sidebar.mainNavigation')} className="relative flex flex-col">
        {getNavigationGroups(isAdmin(me), chatEnabled).map(({ section, items }) => (
          <div
            key={section ?? 'main'}
            className={sidebarGroupStyles({ section: Boolean(section) })}
          >
            {items.map(({ labelKey, ...item }) => (
              <UINavItem key={item.to} {...item} label={t(labelKey)} count={navCounts[item.to]} />
            ))}
          </div>
        ))}
      </nav>
      <Link
        to="/profile"
        data-ph-capture-attribute-label={t('app.profile')}
        aria-label={t('app.profile')}
        className={cn(
          sidebarUserStyles(),
          'border border-transparent focus-visible:outline-2 focus-visible:outline-blue',
        )}
        activeProps={{ className: 'nav-item-active border border-white-10' }}
      >
        <span className="relative z-10 flex min-w-0 items-center gap-2.5">
          <span className="relative shrink-0">
            <img
              src={user.avatar ?? '/app/avatar.png'}
              alt=""
              className="size-8.5 rounded-full object-cover"
            />
            {user.coins !== undefined && (
              // Overlaps the avatar's bottom edge, so the name keeps its full width.
              <span className="absolute -bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-amber-30 bg-ink px-1 text-micro font-semibold tabular-nums">
                <UICoin className="size-2.5" />
                <span aria-hidden="true">
                  {formatCompactNumber(user.coins, i18n.resolvedLanguage)}
                </span>
                <span className="sr-only">{t('rewards.balance')}</span>
              </span>
            )}
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <strong className="truncate text-label">{user.name}</strong>
            <span className="truncate text-detail text-secondary">{user.meta}</span>
          </span>
        </span>
      </Link>
    </aside>
  );
}
