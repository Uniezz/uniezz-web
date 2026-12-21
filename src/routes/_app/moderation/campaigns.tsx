import { createFileRoute, redirect } from '@tanstack/react-router';
import { CampaignAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/campaigns')({
  // The backend answers 403 without the campaigns permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'campaigns')) throw redirect({ to: '/moderation', replace: true });
  },
  component: CampaignAdmin,
});
