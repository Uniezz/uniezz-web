import { createFileRoute, redirect } from '@tanstack/react-router';
import { ChallengeAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { isAdmin } from '@/utils';

export const Route = createFileRoute('/_app/moderation/challenges')({
  // Admins only; the backend answers moderators 403 anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!isAdmin(profile)) throw redirect({ to: '/moderation', replace: true });
  },
  component: ChallengeAdmin,
});
