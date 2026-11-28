import { CheckCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation, Option } from '@/@types';
import { toast } from '@/utils/mutationProgress';
import { useMarkChatRead } from './useChat';

/**
 * The menu of one chat list row. Only "Mark as read" for now: pin, mute, archive and delete wait for
 * the backend (uniezz-backend #112).
 */
export function useConversationMenu(conversation: ChatConversation) {
  const { t } = useTranslation();
  const { mutate: markRead } = useMarkChatRead();
  const { id, unreadCount, lastSeq } = conversation;
  const options: Option[] =
    unreadCount > 0 ? [{ value: 'markRead', label: t('chat.markAsRead'), Icon: CheckCheck }] : [];

  function selectAction(action: string) {
    if (action === 'markRead')
      markRead(
        { conversationId: id, seq: lastSeq },
        { onError: () => toast.error(t('apiState.error')) },
      );
  }

  return { options, selectAction };
}
