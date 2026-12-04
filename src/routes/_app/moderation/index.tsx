import { createFileRoute } from '@tanstack/react-router';
import { ReviewQueues } from '@/components/features/moderation';

export const Route = createFileRoute('/_app/moderation/')({ component: ReviewQueues });
