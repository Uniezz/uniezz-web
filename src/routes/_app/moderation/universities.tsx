import { createFileRoute, redirect } from '@tanstack/react-router';
import { UniversityAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/universities')({
  // The backend answers 403 without the universities permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'universities')) throw redirect({ to: '/moderation', replace: true });
  },
  component: UniversityAdmin,
});
