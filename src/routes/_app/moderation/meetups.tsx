import { createFileRoute, redirect } from '@tanstack/react-router';
import { MeetupAdmin } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { can } from '@/utils';

export const Route = createFileRoute('/_app/moderation/meetups')({
  // The backend answers 403 without the meetups permission anyway.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    if (!can(profile, 'meetups')) throw redirect({ to: '/moderation', replace: true });
  },
  component: MeetupAdmin,
});
