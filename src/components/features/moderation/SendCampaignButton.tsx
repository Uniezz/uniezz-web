import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CampaignRowProps } from '@/@types';
import { useScheduleCampaign } from '@/hooks';
import { UIButton, UIDialog, UIDialogFooter, UIField } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';

/** Asks when to send before anything leaves: a push cannot be taken back. */
export function SendCampaignButton({ campaign }: Pick<CampaignRowProps, 'campaign'>) {
  const { t } = useTranslation();
  const { mutateAsync: schedule, isPending } = useScheduleCampaign();
  const [open, setOpen] = useState(false);
  const [sendAt, setSendAt] = useState('');

  async function send() {
    try {
      await schedule({
        id: campaign.id,
        sendAt: sendAt ? new Date(sendAt).toISOString() : undefined,
      });
      toast.success(t(sendAt ? 'campaigns.scheduledToast' : 'campaigns.sending'));
      setOpen(false);
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('campaigns.send'), t));
    }
  }

  return (
    <>
      <UIButton size="sm" onClick={() => setOpen(true)}>
        {t('campaigns.send')}
      </UIButton>
      <UIDialog
        open={open}
        onOpenChange={setOpen}
        dismissible={!isPending}
        title={t('campaigns.send')}
        description={t('campaigns.sendDescription')}
        footer={
          <UIDialogFooter>
            <UIButton bg="secondary" disabled={isPending} onClick={() => setOpen(false)}>
              {t('app.cancel')}
            </UIButton>
            <UIButton disabled={isPending} onClick={() => void send()}>
              {t(sendAt ? 'campaigns.schedule' : 'campaigns.sendNow')}
            </UIButton>
          </UIDialogFooter>
        }
      >
        <UIField label={t('campaigns.sendAt')} hint={t('campaigns.sendAtHint')}>
          <input
            type="datetime-local"
            className="app-control scheme-dark"
            value={sendAt}
            onChange={(event) => setSendAt(event.target.value)}
          />
        </UIField>
      </UIDialog>
    </>
  );
}
