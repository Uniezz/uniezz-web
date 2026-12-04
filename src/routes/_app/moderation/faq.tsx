import { createFileRoute } from '@tanstack/react-router';
import { FaqPending } from '@/components/features/faq';

export const Route = createFileRoute('/_app/moderation/faq')({ component: FaqPending });
