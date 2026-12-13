import { createFileRoute, redirect } from '@tanstack/react-router';
import { ModerationLog } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/log')({
  // The backend answers 403 without the audit permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'audit')) throw redirect({ to: '/moderation', replace: true });
  },
  component: ModerationLog,
});
