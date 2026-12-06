import { captureAnalytics, phoneAppStore } from '@/utils';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UITextReveal } from '@/ui/components';

export function LandingJoinTitle() {
  const { t } = useTranslation();
  const title = t('landing.steps.title');
  // a phone opens its store from the title; a computer gets the QR code below it instead
  const appStore = phoneAppStore();
  const handleGetAppClick = () =>
    captureAnalytics('landing_get_app_clicked', { cta: 'landing-get-app-join' });
  return (
    <h2 id="join-title">
      {appStore ? (
        <Link
          id="landing-get-app-join"
          onClick={handleGetAppClick}
          to={appStore}
          className="landing-join-heading-link"
          data-ph-capture-attribute-label={title}
          aria-label={title}
        >
          <UITextReveal text={title} />
          <ArrowUpRight className="landing-join-title-arrow" aria-hidden />
        </Link>
      ) : (
        <UITextReveal text={title} />
      )}
    </h2>
  );
}
