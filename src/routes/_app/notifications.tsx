import { createFileRoute } from '@tanstack/react-router';
import { NotificationsScreen } from '@/components/features/notifications';

export const Route = createFileRoute('/_app/notifications')({ component: NotificationsScreen });
