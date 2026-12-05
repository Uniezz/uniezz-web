import { ArrowUpRight } from 'lucide-react';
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
            {/* pills, not a dotted line: they wrap cleanly at any width */}
            <nav
              aria-label={t('landing.tour.navigation')}
              className="mt-5 flex flex-wrap justify-center gap-2"
            >
              {TOUR_CHAPTERS.map(({ id, label }, index) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => goToTourChapter(index)}
                  data-ph-capture-attribute-label={t(label)}
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-detail text-white transition-colors hover:border-sky hover:text-sky focus-visible:outline-2 focus-visible:outline-blue"
                >
                  {t(label)}
                </button>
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
      </div>
    </section>
  );
}
