import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChallengeCard } from './ChallengeCard';
import { CoinGrants } from './CoinGrants';
import { InviteCard } from './InviteCard';
import { QuestCard } from './QuestCard';
import { RedeemInviteForm } from './RedeemInviteForm';
import { RewardsPinnedBar } from './RewardsPinnedBar';
import { RewardsShopSoon } from './RewardsShopSoon';
import {
  useGoBack,
  useMyDailyQuests,
  useMyInviteCode,
  useMyProfile,
  useScrolledPast,
} from '@/hooks';
import { UICoin, UICollapsingHeader, UIQueryError, UISubTabs } from '@/ui/components';
import { copyInviteCode, HEADER_COMPACT_OFFSET, shareInviteLink } from '@/utils';
import { formatCompactNumber } from '@/utils/numberFormat';

/** Sentinel just after a card; pins when that card has scrolled above the viewport, as on mobile. */
function RewardsCardPinSentinel({ onPin }: { onPin: (pinned: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        onPin(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [onPin]);
  return <div ref={ref} className="h-0 w-full shrink-0" aria-hidden="true" />;
}

/** The mobile app's rewards screen: a pushed screen, one list under a pinned header. */
export function RewardsPhonePage() {
  const { t, i18n } = useTranslation();
  const goBack = useGoBack();
  const { data: profile } = useMyProfile();
  const { data: invite } = useMyInviteCode();
  const { data: quests, isPending, isError, refetch } = useMyDailyQuests();
  const [tab, setTab] = useState<'earn' | 'spend'>('earn');
  const [isInvitePinned, setIsInvitePinned] = useState(false);
  const [areQuestsPinned, setAreQuestsPinned] = useState(false);
  const isCompact = useScrolledPast(HEADER_COMPACT_OFFSET);
  const handleBack = () => goBack({ to: '/profile' });
  const showQuestsPin = tab === 'earn' && areQuestsPinned;

  return (
    <div data-hide-bottom-tabs className="-mt-6 pb-10">
      <UICollapsingHeader
        title={t('rewards.title')}
        isCompact={isCompact}
        onBack={handleBack}
        backLabel={t('app.back')}
      >
        <UISubTabs
          tabs={[
            { id: 'earn', label: t('rewards.tabEarn') },
            { id: 'spend', label: t('rewards.tabSpend') },
          ]}
          value={tab}
          onChange={setTab}
          label={t('rewards.title')}
          idPrefix="rewards"
          className="gap-0 px-4"
        />
      </UICollapsingHeader>
      <div className="pointer-events-none sticky top-[calc(max(8px,env(safe-area-inset-top))+8.5rem)] z-10">
        <RewardsPinnedBar
          inviteCode={invite?.code}
          onInvitePress={() => invite?.code && void shareInviteLink(t, invite.code)}
          onCopyPress={() => invite?.code && void copyInviteCode(t, invite.code)}
          isInviteShown={isInvitePinned}
          quests={quests}
          areQuestsShown={showQuestsPin}
        />
      </div>
      <div
        id="rewards-tab-panel"
        role="tabpanel"
        aria-labelledby={`rewards-tab-${tab}`}
        className="flex flex-col gap-4 pt-2"
      >
        <div className="flex flex-col gap-0.5">
          <p className="text-detail text-secondary">{t('rewards.balance')}</p>
          <p className="flex items-center gap-2">
            <UICoin className="size-7" />
            <span className="text-[30px] leading-none font-bold tracking-[-1px] text-amber tabular-nums">
              {formatCompactNumber(profile?.coins ?? 0, i18n.resolvedLanguage)}
            </span>
          </p>
        </div>
        <InviteCard />
        <RewardsCardPinSentinel onPin={setIsInvitePinned} />
        <RedeemInviteForm />
        {tab === 'spend' ? (
          <RewardsShopSoon />
        ) : (
          <>
            {isPending ? (
              <div
                role="status"
                aria-label={t('apiState.loading')}
                className="h-45 animate-pulse rounded-2xl bg-white-5"
              />
            ) : isError ? (
              <UIQueryError retry={() => void refetch()} />
            ) : (
              <QuestCard quests={quests} />
            )}
            <RewardsCardPinSentinel onPin={setAreQuestsPinned} />
            <ChallengeCard />
            <h2 className="text-body font-semibold">{t('rewards.historyTitle')}</h2>
            <div className="-mt-3">
              <CoinGrants />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
