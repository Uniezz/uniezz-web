import { useSyncExternalStore } from 'react';

import { getChatDraft, subscribeChatDrafts } from '@/utils/chatDrafts';

/** The unsent text of one chat. It updates when the draft changes anywhere in the app. */
export function useChatDraft(conversationId: string) {
  return useSyncExternalStore(subscribeChatDrafts, () => getChatDraft(conversationId));
}
