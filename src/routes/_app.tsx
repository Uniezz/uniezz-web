import { NotificationsButton } from '@/components/features/notifications';
import { BrandBackground, UIBottomTabs, UISidebar } from '@/ui/components';
import { Outlet, createFileRoute, redirect, retainSearchParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useChatStream, useMyProfile } from '@/hooks';
import { useFeatureFlagEnabled } from '@posthog/react';
import { myProfileQueryOptions } from '@/hooks';
import { ApiRequestError } from '@/api';
import { authorName } from '@/utils';
import { isStaff, saveReturnPath } from '@/utils';
import { optionalSearchStringSchema, returnPathSchema } from '@/schemas';
import { privateRouteHead } from '@/utils/routeHead';

export const Route = createFileRoute('/_app')({
  head: ({ matches }) => privateRouteHead(matches[matches.length - 1]!.pathname),
  // Runs on every visit to a closed page, including Back. A guest, such as one opening a shared
  // post on a computer, goes to the landing with `replace`, so the closed page is not kept in
  // history; staff sign in at /login and come back to the saved page.
  beforeLoad: async ({ context, location }) => {
    let profile;
    try {
      profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        saveReturnPath(location.href);
        throw redirect({ to: '/', replace: true });
      }
      throw error;
    }
    // The web is for moderators and admins only; students get the landing with the app links.
    if (!isStaff(profile)) throw redirect({ to: '/', replace: true });
  },
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    conversationId?: string;
    chatType?: 'groups' | 'connections' | 'requests' | undefined;
    /** Where the open post was opened from, so returning from it keeps its Back. */
    postFrom?: string;
  } => {
    const conversationId = optionalSearchStringSchema.parse(search.conversationId);
    const postFrom = returnPathSchema.parse(search.postFrom);
    const chatType =
      search.chatType === 'groups' ||
      search.chatType === 'connections' ||
      search.chatType === 'requests'
        ? search.chatType
        : undefined;
    return {
      ...(chatType ? { chatType } : {}),
      ...(conversationId ? { conversationId } : {}),
      ...(postFrom ? { postFrom } : {}),
    };
  },
  search: {
    middlewares: [retainSearchParams(['chatType', 'conversationId', 'postFrom'])],
  },
  component: AppLayout,
});

function AppLayout() {
  const { t } = useTranslation();
  const { data: profile } = useMyProfile();
  // live chat: new messages, reads and chat changes arrive without a reload, on every page
  useChatStream(useFeatureFlagEnabled('chat') === true);
  return (
    <>
      <BrandBackground variant="app" className="app-shell-background flex min-h-svh">
        <UISidebar
          className="sticky top-0 hidden h-svh lg:flex"
          brandAction={<NotificationsButton />}
          user={{
            initials: '',
            name: authorName(profile) || t('app.profile'),
            meta: profile?.universityId.toUpperCase() ?? '',
            avatar: profile?.avatarUrl ?? '/app/avatar.png',
            coins: profile?.coins,
          }}
        />
        {/* on a phone, the mobile app's 16px sides at every width, and room for the floating tab bar */}
        <main className="min-w-0 flex-1 px-4 py-6 pb-[calc(var(--bottom-tabs-height)+16px)] lg:px-10 lg:py-7 lg:pb-7">
          <Outlet />
          <UIBottomTabs />
        </main>
      </BrandBackground>
    </>
  );
}
