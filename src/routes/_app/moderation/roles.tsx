import { createFileRoute, redirect } from '@tanstack/react-router';
import { RoleAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/roles')({
  // The backend answers 403 without the roles permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'roles')) throw redirect({ to: '/moderation', replace: true });
  },
  component: RoleAdmin,
});
