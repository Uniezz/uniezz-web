import { createFileRoute, redirect } from '@tanstack/react-router';
import type { ReviewQueue } from '@/@types';
import { ReviewQueues } from '@/components/features/moderation';
import { myProfileQueryOptions } from '@/hooks';
import { moderationNav } from '@/utils';

const queues: readonly ReviewQueue[] = ['verifications', 'images', 'dormPhotos', 'faq'];

export const Route = createFileRoute('/_app/moderation/')({
  // The open queue lives in the URL, so a refresh or the way back from a report keeps it.
  validateSearch: (search: Record<string, unknown>): { queue?: ReviewQueue } => ({
    queue: queues.find((queue) => queue === search.queue),
  }),
  // Every staff sign-in lands here; a role without any review queue goes to its first tool instead.
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQueryOptions());
    const [first] = moderationNav(profile);
    if (first?.to !== '/moderation') throw redirect({ to: first?.to ?? '/feed', replace: true });
  },
  component: ReviewQueues,
});
