import { createFileRoute } from '@tanstack/react-router';
import { ImageQueue } from '@/components/features/moderation';

export const Route = createFileRoute('/_app/moderation/images')({ component: ImageQueue });
