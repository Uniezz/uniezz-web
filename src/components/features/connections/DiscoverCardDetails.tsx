import { useTranslation } from 'react-i18next';
import type { DiscoveryCard } from '@/@types';
import { InterestChips } from './InterestChips';

/** Text and interest sections shared between the phone card and the details sheet. */
export function DiscoverCardDetails({ card }: { card: DiscoveryCard }) {
  const { t } = useTranslation();
  return (
    <>
      {card.intent ? (
        <section className="flex flex-col gap-1.5">
          <p className="text-micro font-semibold text-sky">{t('connections.lookingFor')}</p>
          <p className="text-[21px] font-bold wrap-anywhere max-lg:text-label max-lg:font-semibold">
            {card.intent}
          </p>
        </section>
      ) : null}
      {card.bio ? (
        <p className="text-base leading-6 wrap-anywhere whitespace-pre-wrap text-white-80">
          {card.bio}
        </p>
      ) : null}
      {card.sharedInterests?.length ? (
        <section className="flex flex-col gap-1.5">
          <p className="text-micro font-semibold text-sky">{t('connections.inCommon')}</p>
          <InterestChips interests={card.sharedInterests} label={t('connections.inCommon')} />
        </section>
      ) : null}
      {card.interests?.length ? (
        <section className="flex flex-col gap-1.5">
          <p className="text-micro font-semibold text-secondary">{t('connections.interests')}</p>
          <InterestChips interests={card.interests} label={t('connections.interests')} />
        </section>
      ) : null}
    </>
  );
}
