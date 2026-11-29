import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ChatThread, GroupSettingsScreen } from '@/components/features/chat';
import { useConversation, useGoBack, usePhoneViewport } from '@/hooks';
import { UIButton, UIQueryError } from '@/ui/components';

export const Route = createFileRoute('/_app/chat/group/$conversationId')({
  component: GroupSettingsPage,
});

function GroupSettingsPage() {
  const { conversationId } = Route.useParams();
  const { t } = useTranslation();
  const { data: conversation, isError, refetch } = useConversation(conversationId);
  const isPhone = usePhoneViewport();
  const goBack = useGoBack();
  const close = () => goBack({ to: '/chat', search: { conversationId } });
  if (isError || conversation?.kind !== 'group' || !conversation.myRole)
    return (
      <div className="p-4">
        <UIButton bg="glass" onClick={close}>
          {t('app.back')}
        </UIButton>
        {isError ? (
          <UIQueryError retry={() => void refetch()} />
        ) : (
          <p role="status">{t(conversation ? 'app.empty' : 'apiState.loading')}</p>
        )}
      </div>
    );
  return (
    <div
      key={conversationId}
      className="grid h-full min-h-0 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-5"
    >
      {!isPhone && <ChatThread conversation={conversation} onBack={close} />}
      <GroupSettingsScreen conversation={conversation} onClose={close} />
    </div>
  );
}
