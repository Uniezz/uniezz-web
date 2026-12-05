import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLandingScroll } from '@/hooks';
import { LandingFeedPreview } from './LandingFeedPreview';
import { LandingGetAppButton } from './LandingGetAppButton';
import { goToTourChapter, TOUR_CHAPTERS } from './LandingTour';

// what uniezz is for, first: each opens its chapter of the tour below
const HERO_CHAPTERS = ['study', 'faq', 'chat', 'people'];

export function LandingHero() {
  const { t } = useTranslation();
  const { ref, activeStep, isPinned } = useLandingScroll(2);
  return (
    <section ref={ref} id="life" className="landing-opening" aria-labelledby="landing-title">
      <div className="landing-opening-stage">
        <div className="landing-opening-front" inert={isPinned && activeStep === 1}>
          <h1 id="landing-title" className="landing-wordmark">
            {t('common.appName').toLowerCase()}
          </h1>
          <div className="landing-opening-intro">
            <p>{t('landing.hero.description')}</p>
            <nav
              aria-label={t('landing.tour.navigation')}
              className="mt-4 flex flex-wrap justify-center gap-x-2 gap-y-1 text-body text-white"
            >
              {TOUR_CHAPTERS.map((chapter, index) => ({ ...chapter, index }))
                .filter(({ id }) => HERO_CHAPTERS.includes(id))
                .map(({ id, label, index }, position) => (
                  <span key={id} className="flex items-center gap-x-2">
                    {position > 0 && (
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
        <div
          className="landing-opening-reveal landing-container"
          inert={isPinned && activeStep === 0}
        >
          <div className="landing-opening-copy">
            <h2 className="landing-display">
              {t('landing.hero.title')}
              <br />
              <span className="text-sky">{t('landing.hero.serif')}</span>
            </h2>
            <p className="mt-6 max-w-95 text-base leading-relaxed text-secondary">
              {t('landing.hero.caption')}
            </p>
          </div>
          <div className="landing-opening-product">
            <LandingFeedPreview />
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
