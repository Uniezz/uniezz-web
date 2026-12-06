import { Outlet, createFileRoute, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useMyProfile } from '@/hooks';
import { UITopbar } from '@/ui/components';
import { isAdmin, moderationNav } from '@/utils';

export const Route = createFileRoute('/_app/moderation')({
  component: ModerationLayout,
});

// Each tool is its own page, listed in the sidebar.
function ModerationLayout() {
  const { t } = useTranslation();
  const { data: me } = useMyProfile();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const tabs = moderationNav(isAdmin(me));
  const current =
    tabs.find(({ to }) => to !== '/moderation' && pathname.startsWith(to)) ?? tabs[0]!;

  return (
    <div className="flex h-[calc(100svh-56px)] min-h-0 flex-col">
      <UITopbar title={t(current.to === '/moderation' ? 'moderation.title' : current.labelKey)} />
      <div className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
