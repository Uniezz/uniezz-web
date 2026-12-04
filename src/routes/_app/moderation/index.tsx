import { createFileRoute } from '@tanstack/react-router';
import { ReportQueue } from '@/components/features/moderation';

export const Route = createFileRoute('/_app/moderation/')({ component: ReportQueue });
