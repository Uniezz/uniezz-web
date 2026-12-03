import { useRef, useSyncExternalStore } from 'react';

import { sendChatTyping } from '@/api';
import { CHAT_TYPING_INTERVAL, getChatTyping, subscribeChatTyping } from '@/utils';
import { useMyProfile } from './useMyProfile';

/** The other students typing in a chat now, from the chat stream. */
export function useChatTyping(conversationId: string) {
  const { data: me } = useMyProfile();
  const ids = useSyncExternalStore(subscribeChatTyping, () => getChatTyping(conversationId));
  return ids.filter((id) => id !== me?.id);
}

/** Tells the others the student is typing, at most every CHAT_TYPING_INTERVAL; a failure is ignored. */
export function useSendChatTyping(conversationId: string) {
  const lastSent = useRef(0);
  return () => {
    const now = Date.now();
    if (!conversationId || now - lastSent.current < CHAT_TYPING_INTERVAL) return;
    lastSent.current = now;
    sendChatTyping(conversationId).catch(() => undefined);
  };
}
