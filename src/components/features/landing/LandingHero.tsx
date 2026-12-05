import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LandingGetAppButton } from './LandingGetAppButton';
import { goToTourChapter, TOUR_CHAPTERS } from './LandingTour';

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
            <nav
              aria-label={t('landing.tour.navigation')}
              className="mt-4 flex flex-wrap justify-center gap-x-2 gap-y-1 text-body text-white"
            >
              {TOUR_CHAPTERS.map(({ id, label }, index) => (
                <span key={id} className="flex items-center gap-x-2">
                  {index > 0 && (
                    <span aria-hidden className="text-white/40">
                      ·
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => goToTourChapter(index)}
                    data-ph-capture-attribute-label={t(label)}
                    className="landing-text-link"
                  >
                    {t(label)}
                  </button>
                </span>
              ))}
            </nav>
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
        <div className="landing-hero-bottom">
          <a
            href="#explore"
            data-ph-capture-attribute-label={t('landing.hero.scroll')}
            className="landing-text-link"
          >
            {t('landing.hero.scroll')}
            <ArrowDown size={14} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
