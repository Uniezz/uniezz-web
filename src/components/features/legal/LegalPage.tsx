import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UIWordmark } from '@/ui/components';

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalPageProps = {
  title: string;
  intro: string;
  sections: LegalSection[];
  /** The day the text last changed, as YYYY-MM-DD; bump it with every change to the text. */
  updatedAt: string;
  children?: ReactNode;
};

export function LegalPage({ title, intro, sections, updatedAt, children }: LegalPageProps) {
  const { i18n } = useTranslation();
  const isPolish = i18n.resolvedLanguage === 'pl';
  // Read as UTC, so the day does not shift with the reader's time zone.
  const updatedLabel = new Intl.DateTimeFormat(isPolish ? 'pl-PL' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${updatedAt}T00:00:00Z`));

  return (
    <div className="bg-app min-h-svh px-8 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-12 flex items-center justify-between gap-4 border-b border-white-10 pb-5">
          <Link
            to="/"
            data-ph-capture-attribute-label={isPolish ? 'Wróć na stronę główną' : 'Back to home'}
            className="flex min-h-11 items-center gap-2 text-detail text-secondary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
          >
            <ArrowLeft size={16} aria-hidden />
            <span>{isPolish ? 'Wróć na stronę główną' : 'Back to uniezz'}</span>
          </Link>
          <UIWordmark className="text-xl font-semibold tracking-tight" />
        </header>

        <main>
          <article className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
              <p className="text-body leading-relaxed text-secondary">{intro}</p>
              <p className="text-detail text-secondary">
                {isPolish ? 'Ostatnia aktualizacja: ' : 'Last updated: '}
                <time dateTime={updatedAt}>{updatedLabel}</time>
              </p>
            </div>
            {children}
            <div className="space-y-8">
              {sections.map(({ title: sectionTitle, paragraphs, bullets }) => (
                <section key={sectionTitle} className="space-y-3">
                  <h2 className="text-xl font-semibold">{sectionTitle}</h2>
                  {paragraphs?.map((paragraph) => (
                    <p key={paragraph} className="leading-relaxed text-white-80">
                      {paragraph}
                    </p>
                  ))}
                  {bullets && (
                    <ul className="list-disc space-y-2 pl-6 leading-relaxed text-white-80">
                      {bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </article>
        </main>

        <footer className="mt-16 flex flex-wrap gap-x-5 gap-y-2 border-t border-white-10 pt-5 text-detail text-secondary">
          <Link
            to="/privacy"
            data-ph-capture-attribute-label={isPolish ? 'Polityka prywatności' : 'Privacy policy'}
            className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
          >
            {isPolish ? 'Polityka prywatności' : 'Privacy policy'}
          </Link>
          <Link
            to="/terms"
            data-ph-capture-attribute-label={isPolish ? 'Regulamin' : 'Terms and conditions'}
            className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
          >
            {isPolish ? 'Regulamin' : 'Terms and conditions'}
          </Link>
          <Link
            to="/child-safety"
            data-ph-capture-attribute-label={
              isPolish ? 'Standardy bezpieczeństwa dzieci' : 'Child safety standards'
            }
            className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
          >
            {isPolish ? 'Bezpieczeństwo dzieci' : 'Child safety'}
          </Link>
          <a
            href="mailto:info@madis.it.com"
            data-ph-capture-attribute-label={isPolish ? 'Kontakt' : 'Contact'}
            className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
          >
            {isPolish ? 'Kontakt' : 'Contact'}
          </a>
        </footer>
      </div>
    </div>
  );
}
