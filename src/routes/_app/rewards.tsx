import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  ChallengeCard,
  CoinGrants,
  InviteCard,
  QuestCard,
  RedeemInviteForm,
  RewardsShopSoon,
} from '@/components/features/rewards';
import { useMyDailyQuests, useMyProfile } from '@/hooks';
import {
  UICoin,
  UIPanel,
  UIQueryError,
  UITabs,
  UITabsList,
  UITabsTrigger,
  UITopbar,
} from '@/ui/components';
import { formatCompactNumber } from '@/utils/numberFormat';

export const Route = createFileRoute('/_app/rewards')({ component: RewardsPage });

function RewardsPage() {
  return <RewardsDesktopPage />;
}

function RewardsDesktopPage() {
  const { t, i18n } = useTranslation();
  const { data: profile } = useMyProfile();
  const { data: quests, isPending, isError, refetch } = useMyDailyQuests();
  const [tab, setTab] = useState<'earn' | 'spend'>('earn');

  return (
    <div className="flex h-[calc(100svh-56px)] min-h-0 flex-col">
      <UITopbar title={t('rewards.title')}>
        {/* on a phone, the app's balance block: the label above a large amber amount */}
        <p className="flex items-center gap-2 text-detail text-secondary">
          {t('rewards.balance')}
          <span className="flex items-center gap-2">
            <UICoin className="size-6" />
            <span className="text-section font-semibold text-white tabular-nums">
              {formatCompactNumber(profile?.coins ?? 0, i18n.resolvedLanguage)}
            </span>
          </span>
        </p>
      </UITopbar>
      <UITabs value={tab} onValueChange={setTab} variant="underline">
        <UITabsList aria-label={t('rewards.title')} className="mb-5 shrink-0">
          {[
            { id: 'earn', label: t('rewards.tabEarn') },
            { id: 'spend', label: t('rewards.tabSpend') },
          ].map((tab) => (
            <UITabsTrigger
              key={tab.id}
              value={tab.id}
              id={`rewards-tab-${tab.id}`}
              aria-controls="rewards-tab-panel"
              data-ph-capture-attribute-label={`View rewards ${tab.id}`}
            >
              {tab.label}
            </UITabsTrigger>
          ))}
        </UITabsList>
      </UITabs>
      <div
        id="rewards-tab-panel"
        role="tabpanel"
        aria-labelledby={`rewards-tab-${tab}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        {tab === 'spend' ? (
          <RewardsShopSoon />
        ) : (
          <div className="grid min-h-0 flex-1 items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
            {/* on a phone, the app's order: invite and redeem cards above the quests */}
            <div className="space-y-5">
              {isPending ? (
                <p role="status">{t('apiState.loading')}</p>
              ) : isError ? (
                <UIQueryError retry={() => void refetch()} />
              ) : (
                <QuestCard quests={quests} />
              )}
              <ChallengeCard />
              <InviteCard />
              <RedeemInviteForm />
            </div>
            {/* on a phone, a plain list under the cards with its own scroll height, as the app shows it */}
            <UIPanel className="flex h-full min-h-0 flex-col">
              <h2 className="text-section font-semibold">{t('rewards.historyTitle')}</h2>
              <CoinGrants />
            </UIPanel>
          </div>
        )}
      </div>
    </div>
  );
}
