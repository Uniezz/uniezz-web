import { createFileRoute } from '@tanstack/react-router';
import type { ReviewQueue } from '@/@types';
import { ReviewQueues } from '@/components/features/moderation';

const queues: readonly ReviewQueue[] = ['verifications', 'images', 'dormPhotos', 'faq'];

export const Route = createFileRoute('/_app/moderation/')({
  // The open queue lives in the URL, so a refresh or the way back from a report keeps it.
  validateSearch: (search: Record<string, unknown>): { queue?: ReviewQueue } => ({
    queue: queues.find((queue) => queue === search.queue),
  }),
  component: ReviewQueues,
});
