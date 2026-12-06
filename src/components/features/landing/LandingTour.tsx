import { useLandingScroll } from '@/hooks';
import { LANDING_MOTION_QUERY } from '@/utils';
import { useTranslation } from 'react-i18next';
import { UITextReveal } from '@/ui/components';
import { LandingAppScreen } from './LandingAppScreen';

export const TOUR_CHAPTERS = [
  {
    id: 'people',
    label: 'connections.title',
    screens: ['/landing/screens/profile.webp', '/landing/screens/profile-more.webp'],
  },
  {
    id: 'chat',
    label: 'chat.title',
    screens: ['/landing/screens/chats.webp', '/landing/screens/conversation.webp'],
  },
  {
    id: 'study',
    label: 'exams.title',
    screens: ['/landing/screens/exams.webp', '/landing/screens/lecturers.webp'],
  },
  {
    id: 'faq',
    label: 'faq.title',
    screens: ['/landing/screens/faq.webp', '/landing/screens/faq-answer.webp'],
  },
] as const;

/** Scrolls to a tour chapter: while the tour is pinned, to the point of the scroll that shows it. */
export function goToTourChapter(index: number) {
  const section = document.getElementById('explore');
  if (!section) return;
  if (!matchMedia(LANDING_MOTION_QUERY).matches) {
    section.querySelector(`#tour-${TOUR_CHAPTERS[index].id}`)?.scrollIntoView({ behavior: 'auto' });
    return;
  }
  const distance =
    section.offsetHeight - (section.firstElementChild?.clientHeight ?? window.innerHeight - 80);
  const top = section.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({
    top: top + (distance * (index + 0.3)) / TOUR_CHAPTERS.length,
    behavior: 'smooth',
  });
}

export function LandingTour() {
  const { t } = useTranslation();
  const { ref, activeStep, isPinned } = useLandingScroll(TOUR_CHAPTERS.length);

  return (
    <section
      ref={ref}
      id="explore"
      className="landing-tour"
      aria-label={t('landing.tour.navigation')}
    >
      <div className="landing-tour-stage landing-container">
        <div className="landing-tour-scenes">
          {TOUR_CHAPTERS.map(({ id, label, screens }, index) => (
            <article
              key={id}
              id={`tour-${id}`}
              className="landing-tour-scene"
              data-active={activeStep === index}
              aria-hidden={isPinned && activeStep !== index ? true : undefined}
              inert={isPinned && activeStep !== index}
            >
              <div className="landing-tour-copy">
                <h2 className="landing-display">
                  <UITextReveal text={t(`landing.tour.${id}.title`)} />
                </h2>
                <p className="mt-6 max-w-100 text-base leading-relaxed text-secondary">
                  {t(`landing.tour.${id}.body`)}
                </p>
              </div>
              <div className="landing-tour-product">
                <LandingAppScreen screens={screens} alt={t(label)} />
              </div>
            </article>
          ))}
        </div>
        <nav aria-label={t('landing.tour.navigation')} className="landing-tour-tabs">
          {TOUR_CHAPTERS.map(({ id, label }, index) => (
            <button
              key={id}
              type="button"
              data-ph-capture-attribute-label={t(label)}
              onClick={() => goToTourChapter(index)}
              aria-current={isPinned && activeStep === index ? 'step' : undefined}
              className="landing-chapter-link"
            >
              <span>{t(label)}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
