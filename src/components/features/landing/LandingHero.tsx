import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LandingGetAppButton } from './LandingGetAppButton';

export function LandingHero() {
  const { t } = useTranslation();
  return (
    <section id="life" className="landing-opening" aria-labelledby="landing-title">
      <div className="landing-opening-stage">
        <div className="landing-opening-front">
          {/* what uniezz gives, big; the name is in the header */}
          <h1 id="landing-title" className="landing-display mb-6 max-w-[18ch]">
            {t('landing.hero.headline')}
          </h1>
          <div className="landing-opening-intro">
            <p>{t('landing.hero.description')}</p>
            <LandingGetAppButton
              id="landing-get-app-hero"
              bg="transparent"
              className="landing-cta mt-6"
            >
              {t('landing.getApp')}
              <ArrowUpRight size={18} aria-hidden />
            </LandingGetAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
