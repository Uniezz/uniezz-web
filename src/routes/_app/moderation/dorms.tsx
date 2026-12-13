import { createFileRoute, redirect } from '@tanstack/react-router';
import { DormAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/dorms')({
  // The backend answers 403 without the housing permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'housing')) throw redirect({ to: '/moderation', replace: true });
  },
  component: DormAdmin,
});
