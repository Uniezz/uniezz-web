import { useTranslation } from 'react-i18next';
import type { CampaignRowProps } from '@/@types';
import { useDeleteCampaign, useTestCampaign, useUnscheduleCampaign } from '@/hooks';
import { UIButton } from '@/ui/components';
import { dateFormatter, moderationErrorMessage, toast } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';
import { SendCampaignButton } from './SendCampaignButton';

/** A campaign with what can be done to it now: a draft is edited and sent, a scheduled one cancelled. */
export function CampaignRow({ campaign, onEdit }: CampaignRowProps) {
  const { t, i18n } = useTranslation();
  const { mutateAsync: test, isPending: isTesting } = useTestCampaign();
  const { mutateAsync: unschedule, isPending: isCancelling } = useUnscheduleCampaign();
  const { mutateAsync: remove } = useDeleteCampaign();
  const { id, push, email, status, sendAt, stats, universityIds } = campaign;
  const formatDate = dateFormatter(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  async function run(action: (id: string) => Promise<unknown>, label: string, success: string) {
    try {
      await action(id);
      toast.success(success);
    } catch (error) {
      toast.error(moderationErrorMessage(error, label, t));
    }
  }

  return (
    <div
      role="listitem"
      className="flex flex-wrap items-center gap-4 border-b border-border px-1 py-3"
    >
      <div className="min-w-0 flex-1 basis-64">
        <h3 className="truncate text-body font-medium">{campaign.texts.pl?.title}</h3>
        <p className="text-detail text-secondary">
          {[
            t(
              status === 'draft'
                ? 'campaigns.draft'
                : status === 'scheduled'
                  ? 'campaigns.scheduled'
                  : 'campaigns.sent',
            ),
            sendAt && formatDate.format(new Date(sendAt)),
            push && t('campaigns.push'),
            email && t('campaigns.email'),
            universityIds?.length
              ? universityIds.map((university) => university.toUpperCase()).join(', ')
              : t('campaigns.everyone'),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {status === 'sent' && push && (
          <p className="text-detail text-secondary">
            {t('campaigns.pushStats', { sent: stats.pushSent, opened: stats.pushOpened })}
          </p>
        )}
        {status === 'sent' && email && (
          <p className="text-detail text-secondary">
            {t('campaigns.emailStats', {
              sent: stats.emailSent,
              delivered: stats.emailDelivered,
              opened: stats.emailOpened,
              clicked: stats.emailClicked,
            })}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <UIButton
          size="sm"
          bg="secondary"
          disabled={isTesting}
          onClick={() => void run(test, t('campaigns.test'), t('campaigns.tested'))}
        >
          {t('campaigns.test')}
        </UIButton>
        {status === 'draft' && (
          <>
            <UIButton size="sm" bg="secondary" onClick={onEdit}>
              {t('campaigns.edit')}
            </UIButton>
            <ConfirmActionButton
              label={t('campaigns.delete')}
              description={t('campaigns.deleteDescription')}
              success={t('campaigns.deleted')}
              onConfirm={() => remove(id)}
            />
            <SendCampaignButton campaign={campaign} />
          </>
        )}
        {status === 'scheduled' && (
          <UIButton
            size="sm"
            bg="secondary"
            disabled={isCancelling}
            onClick={() => void run(unschedule, t('campaigns.cancel'), t('campaigns.cancelled'))}
          >
            {t('campaigns.cancel')}
          </UIButton>
        )}
      </div>
    </div>
  );
}
