import { useTranslation } from 'react-i18next';

import { usePublicProfile, useSendChatRequest } from '@/hooks';
import { UIEmpty, UIPanel } from '@/ui/components';
import { authorName, chatRequestDraftKey } from '@/utils';
import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';

/**
 * Desktop: a chat with a student who has none with you yet, shown as any other chat. The first
 * message goes out as a message request, which creates the conversation, as in the mobile app.
 */
export function ChatDraftThread({
  userId,
  onBack,
  onCreated,
}: {
  userId: string;
  onBack: () => void;
  onCreated: (conversationId: string) => void;
}) {
  const { t } = useTranslation();
  const { data: student } = usePublicProfile(userId);
  const title = authorName(student) || t('apiState.student');
  const { sendRequest, isUnavailable } = useSendChatRequest(userId, title, onCreated);
  return (
    <UIPanel className="flex h-full min-h-0 flex-col p-0">
      <ChatHeader
        title={title}
        roles={student?.roles}
        avatarUrl={student?.avatarUrl ?? undefined}
        onBack={onBack}
      />
      <div className="flex min-h-0 flex-1 items-center justify-center px-7">
        <UIEmpty>
          <p>
            {isUnavailable ? t('chat.unavailable') : t('chat.requestFirstMessage', { name: title })}
          </p>
        </UIEmpty>
      </div>
      {!isUnavailable && (
        <ChatComposer
          conversationId={chatRequestDraftKey(userId)}
          // a request is text only, so there is no image to open
          onPreview={() => undefined}
          onSendText={sendRequest}
        />
      )}
    </UIPanel>
  );
}
