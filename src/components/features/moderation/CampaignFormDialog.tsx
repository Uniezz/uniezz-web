import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CampaignFormDialogProps, CampaignFormSchema } from '@/@types';
import { useCreateCampaign, useReplaceCampaign } from '@/hooks';
import { campaignBody } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';
import { CampaignForm } from './CampaignForm';

/** Writes a campaign draft; sending it is a separate step in the list. */
export function CampaignFormDialog({ open, campaign, onClose }: CampaignFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutateAsync: createCampaign, isPending: isCreating } = useCreateCampaign();
  const { mutateAsync: replaceCampaign, isPending: isReplacing } = useReplaceCampaign();
  const isPending = isCreating || isReplacing;
  // With unsaved edits only Cancel closes it, so Esc or a stray click outside loses nothing.
  const [isDirty, setIsDirty] = useState(false);
  function close() {
    setIsDirty(false);
    onClose();
  }

  async function submit(values: CampaignFormSchema) {
    try {
      if (campaign) await replaceCampaign({ id: campaign.id, body: campaignBody(values) });
      else await createCampaign(campaignBody(values));
      toast.success(t('campaigns.saved'));
      close();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('campaigns.save'), t));
    }
  }

  return (
    <UIDialog
      placement="right"
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
      dismissible={!isPending && !isDirty}
      title={t(campaign ? 'campaigns.edit' : 'campaigns.new')}
      description={t('campaigns.formDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={close} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('campaigns.save')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <CampaignForm
        id={formId}
        campaign={campaign}
        onSubmit={(values) => void submit(values)}
        onDirtyChange={setIsDirty}
      />
    </UIDialog>
  );
}
