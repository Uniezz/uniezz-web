import { Outlet, createFileRoute, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useMyProfile } from '@/hooks';
import { UITopbar } from '@/ui/components';
import { moderationNav } from '@/utils';

export const Route = createFileRoute('/_app/moderation')({
  component: ModerationLayout,
});

// Each tool is its own page, listed in the sidebar.
function ModerationLayout() {
  const { t } = useTranslation();
  const { data: me } = useMyProfile();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const tabs = moderationNav(me);
  const current = tabs.find(({ to }) => to !== '/moderation' && pathname.startsWith(to));

  return (
    <div className="flex h-[calc(100svh-56px)] min-h-0 flex-col">
      <UITopbar title={t(current?.labelKey ?? 'moderation.title')} />
      <div className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
