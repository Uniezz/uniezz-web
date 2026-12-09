import { createFileRoute } from '@tanstack/react-router';
import { DormAdmin } from '@/components/features/moderation';

export const Route = createFileRoute('/_app/moderation/dorms')({
  component: DormAdmin,
});
