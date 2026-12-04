import { Outlet, createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useMyProfile } from '@/hooks';
import { UISubTabs, UITopbar } from '@/ui/components';
import { isAdmin, moderationNav } from '@/utils';

export const Route = createFileRoute('/_app/moderation')({
  component: ModerationLayout,
});

// Each tool is its own page; the desktop sidebar lists them, a phone switches them with these tabs.
function ModerationLayout() {
  const { t } = useTranslation();
  const { data: me } = useMyProfile();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const tabs = moderationNav(isAdmin(me));
  const current =
    tabs.find(({ to }) => to !== '/moderation' && pathname.startsWith(to)) ?? tabs[0]!;

  return (
    <div className="flex h-[calc(100svh-136px)] min-h-0 flex-col lg:h-[calc(100svh-56px)]">
      <UITopbar title={t(current.labelKey)} />
      {tabs.length > 1 && (
        <UISubTabs
          tabs={tabs.map(({ to, labelKey }) => ({ id: to, label: t(labelKey) }))}
          value={current.to}
          onChange={(to) => void navigate({ to, replace: true })}
          label={t('moderation.title')}
          idPrefix="moderation"
          className="mb-4 scrollbar-hidden shrink-0 gap-4 overflow-x-auto lg:hidden [&>button]:whitespace-nowrap"
        />
      )}
      <div className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
