import { createFileRoute } from '@tanstack/react-router';

import { CreateGroup } from '@/components/features/chat';
import { optionalSearchStringSchema } from '@/schemas';
import { UIPanel } from '@/ui/components';

export const Route = createFileRoute('/_app/chat/new-group')({
  // `groupId`: add people to that group instead of creating one, as the app's /chat/new?groupId=
  validateSearch: (search: Record<string, unknown>): { groupId?: string } => {
    const groupId = optionalSearchStringSchema.parse(search.groupId);
    return groupId ? { groupId } : {};
  },
  component: NewGroupPage,
});

function NewGroupPage() {
  const navigate = Route.useNavigate();

  return (
    // On a phone, the form covers the page and its bottom tabs, as a pushed screen does in the app.
    <UIPanel className="flex h-full min-h-0 flex-col overflow-hidden p-8">
      <CreateGroup
        onBack={() =>
          void navigate({
            to: '/chat',
            search: (previous) => ({ ...previous, conversationId: undefined }),
          })
        }
        onCreated={(conversationId) =>
          void navigate({ to: '/chat', search: (previous) => ({ ...previous, conversationId }) })
        }
      />
    </UIPanel>
  );
}
