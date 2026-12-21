import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Virtuoso } from 'react-virtuoso';
import type { Campaign } from '@/@types';
import { useCampaigns } from '@/hooks';
import { UIButton, UIEmpty, UIQueryError, UISkeleton } from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { CampaignFormDialog } from './CampaignFormDialog';
import { CampaignRow } from './CampaignRow';

/** Every push and email campaign with its statistics, and a way to write, test and send one. */
export function CampaignAdmin() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useCampaigns();
  // `null`: the dialog creates a new campaign.
  const [editing, setEditing] = useState<Campaign | null | undefined>(undefined);
  const campaigns = data?.pages.flatMap((page) => page.items ?? []) ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex justify-end">
        <UIButton size="sm" leftIcon={Plus} onClick={() => setEditing(null)}>
          {t('campaigns.new')}
        </UIButton>
      </div>
      {isPending ? (
        <div role="status" aria-label={t('apiState.loading')} className="space-y-2">
          {[0, 1, 2].map((index) => (
            <UISkeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : isError && campaigns.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : campaigns.length === 0 ? (
        <UIEmpty>
          <p>{t('campaigns.empty')}</p>
        </UIEmpty>
      ) : (
        <Virtuoso
          data={campaigns}
          computeItemKey={(_, campaign) => campaign.id}
          endReached={() => {
            if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
          }}
          components={listComponents}
          aria-label={t('campaigns.title')}
          className="min-h-0 flex-1"
          itemContent={(_, campaign) => (
            <CampaignRow campaign={campaign} onEdit={() => setEditing(campaign)} />
          )}
        />
      )}
      <CampaignFormDialog
        open={editing !== undefined}
        campaign={editing ?? undefined}
        onClose={() => setEditing(undefined)}
      />
    </div>
  );
}
