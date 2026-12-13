import { createFileRoute, redirect } from '@tanstack/react-router';
import { ChallengeAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/challenges')({
  // The backend answers 403 without the rewards permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'rewards')) throw redirect({ to: '/moderation', replace: true });
  },
  component: ChallengeAdmin,
});
