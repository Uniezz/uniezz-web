import type { z } from 'zod';
import type { campaignSchema } from '@/schemas';
import type { components } from './schema';

export type Campaign = components['schemas']['Campaign'];
export type CampaignBody = components['schemas']['CampaignRequest'];
export type CampaignInput = { id: string; body: CampaignBody };
export type CampaignScheduleInput = { id: string; sendAt?: string };
export type CampaignFormInput = z.input<typeof campaignSchema>;
export type CampaignFormSchema = z.output<typeof campaignSchema>;

export type CampaignRowProps = { campaign: Campaign; onEdit: () => void };
export type CampaignFormDialogProps = {
  open: boolean;
  /** Left out to create a new campaign. */
  campaign?: Campaign;
  onClose: () => void;
};
export type CampaignFormProps = {
  id: string;
  campaign?: Campaign;
  onSubmit: (values: CampaignFormSchema) => void;
  onDirtyChange?: (dirty: boolean) => void;
};
export type CampaignImageFieldProps = {
  mediaId: string | null;
  /** The picture the campaign already has, shown until another is picked. */
  savedUrl: string | null;
  onChange: (mediaId: string | null) => void;
};
export type CampaignAudienceFieldProps = {
  value: string[];
  onChange: (universityIds: string[]) => void;
};
