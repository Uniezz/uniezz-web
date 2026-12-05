import i18n from '@/i18n';
import posthog from 'posthog-js';
import { clearChatDrafts, isStaff, toast } from '@/utils';
import { Link, createFileRoute, redirect } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UniversityMap } from '@/components/landing';
import { LandingProgress } from '@/components/features/landing';
import { LandingJoin } from '@/components/features/landing';
import { LandingGetAppButton, LandingHero } from '@/components/features/landing';
import { LandingTour } from '@/components/features/landing';
import { LandingUnicat } from '@/components/features/landing';
import { useUniversities } from '@/hooks';
import { UILanguageSwitcher } from '@/ui/components';
import { ApiRequestError, signOut } from '@/api';
import { myProfileQueryOptions } from '@/hooks';
import { homeRouteHead } from '@/utils/routeHead';

export const Route = createFileRoute('/')({
  head: () => homeRouteHead(),
  // Moderators and admins go on to moderation. Every closed page sends a signed-in student here,
  // just after sign-in or with a session from before the web was staff-only: they are signed out.
  beforeLoad: async ({ context }) => {
    try {
      const profile = await context.queryClient.ensureQueryData({
        ...myProfileQueryOptions(),
        retry: false,
      });
      if (isStaff(profile)) throw redirect({ to: '/moderation', replace: true });
      await signOut().catch(() => undefined);
      context.queryClient.clear();
      clearChatDrafts();
      posthog.reset();
      toast.error(i18n.t('auth.staffOnly'));
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) return;
      throw error;
    }
  },
  component: LandingPage,
});

function LandingPage() {
  const { t } = useTranslation();
  const { data: universities = [], isPending, isError } = useUniversities();

  return (
    <div className="landing-page bg-app min-h-svh overflow-x-clip text-white">
      <header className="landing-header">
        <Link
          to="/"
          className="flex items-center gap-0.5 text-xl font-semibold tracking-tight"
          data-ph-capture-attribute-label={t('common.appName')}
          aria-label={t('common.appName')}
        >
          {/* The icon is the "u", so the wordmark reads as one word: [u]niezz. */}
          <img src="/favicon.png" alt="" className="size-9 rounded-lg" />
          <span className="hidden sm:inline">{t('common.appName').toLowerCase().slice(1)}</span>
        </Link>
        <nav
          aria-label={t('landing.navigation')}
          className="hidden items-center gap-7 text-body text-secondary lg:flex"
        >
          <a
            className="landing-text-link"
            data-ph-capture-attribute-label={t('landing.navCommunity')}
            href="#explore"
          >
            {t('landing.navCommunity')}
          </a>
          <a
            className="landing-text-link"
            data-ph-capture-attribute-label={t('landing.unicat.nav')}
            href="#unicat"
          >
            {t('landing.unicat.nav')}
          </a>
          <a
            className="landing-text-link"
            data-ph-capture-attribute-label={t('landing.navJoin')}
            href="#join"
          >
            {t('landing.navJoin')}
          </a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <UILanguageSwitcher />
          <LandingGetAppButton id="landing-get-app-header" bg="secondary" size="sm">
            {t('landing.getApp')}
            <ArrowUpRight size={16} aria-hidden />
          </LandingGetAppButton>
        </div>
      </header>
      <LandingProgress />
      <main>
        <LandingHero />
        <LandingTour />
        <UniversityMap universities={universities} isLoading={isPending} isError={isError} />
        <LandingUnicat />
        <LandingJoin />
      </main>
    </div>
  );
}
