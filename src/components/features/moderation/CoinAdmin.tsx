import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import type { ShopItem } from '@/@types';
import { useCoinRates, useShopItems } from '@/hooks';
import { UIButton, UIQueryError, UISkeleton } from '@/ui/components';
import { dateFormatter, shopItemKindLabels } from '@/utils';
import { CoinRateRow } from './CoinRateRow';
import { ShopItemFormDialog } from './ShopItemFormDialog';

/** What actions pay and cost in coins, and the items students can buy. */
export function CoinAdmin() {
  const { t, i18n } = useTranslation();
  const { data: rates = [], isPending, isError, refetch } = useCoinRates();
  const {
    data,
    isPending: isItemsPending,
    isError: isItemsError,
    refetch: refetchItems,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useShopItems();
  // `null`: the dialog adds a new item.
  const [editing, setEditing] = useState<ShopItem | null | undefined>(undefined);
  const items = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const date = (iso: string | null) => (iso ? formatDate.format(new Date(iso)) : '');

  if (isError || isItemsError) {
    return <UIQueryError retry={() => void Promise.all([refetch(), refetchItems()])} />;
  }
  if (isPending || isItemsPending) {
    return (
      <div role="status" aria-label={t('apiState.loading')} className="space-y-2">
        {[0, 1, 2, 3].map((index) => (
          <UISkeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 space-y-8 overflow-y-auto">
      {(['reward', 'price'] as const).map((kind) => (
        <section key={kind} className="flex flex-col gap-2">
          <h2 className="text-body font-medium">
            {t(kind === 'reward' ? 'coinAdmin.rewards' : 'coinAdmin.prices')}
          </h2>
          {rates
            .filter((rate) => rate.kind === kind)
            .map((rate) => (
              <CoinRateRow key={rate.key} rate={rate} />
            ))}
        </section>
      ))}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-body font-medium">{t('coinAdmin.items')}</h2>
          <UIButton size="sm" leftIcon={Plus} onClick={() => setEditing(null)}>
            {t('coinAdmin.newItem')}
          </UIButton>
        </div>
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 border-b border-border px-1 py-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-body font-medium">
                {item.value === 'gif_avatar' ? t('coinAdmin.gifAvatar') : item.value}
              </h3>
              <p className="truncate text-detail text-secondary">
                {[
                  Object.hasOwn(shopItemKindLabels, item.kind)
                    ? t(shopItemKindLabels[item.kind as keyof typeof shopItemKindLabels])
                    : item.kind,
                  t('rewards.challengeReward', { amount: item.price }),
                  !item.onSale && t('coinAdmin.offSale'),
                  (item.startsAt || item.endsAt) && `${date(item.startsAt)} – ${date(item.endsAt)}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <UIButton size="sm" bg="secondary" onClick={() => setEditing(item)}>
              {t('coinAdmin.editItem')}
            </UIButton>
          </div>
        ))}
        {hasNextPage && (
          <UIButton
            size="sm"
            bg="secondary"
            disabled={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
          >
            {t('coinAdmin.showMore')}
          </UIButton>
        )}
      </section>
      <ShopItemFormDialog
        open={editing !== undefined}
        item={editing ?? undefined}
        onClose={() => setEditing(undefined)}
      />
    </div>
  );
}
