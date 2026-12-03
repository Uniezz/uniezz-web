import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import type { ChatMessage } from '@/@types';
import { CHAT_STREAM_EVENTS, type ChatStreamEvent, chatStreamEventSchema } from '@/schemas';
import {
  chatKeys,
  clearChatTyping,
  patchChatPresence,
  setChatTyping,
  CHAT_STREAM_RETRY_BASE_MS,
  CHAT_STREAM_RETRY_MAX_MS,
} from '@/utils';
import {
  activeChatThreadIds,
  forgetChatConversation,
  patchConversationPreview,
  refreshChatConversationRecord,
  syncChatThread,
} from './useChat';
import { myProfileQueryOptions } from './useMyProfile';

/**
 * Keeps GET /chat/stream open while the tab is visible, and refetches what each event changed, so a
 * message from someone else shows without a reload. The session cookie goes with the request, and the
 * browser reopens a dropped stream itself.
 */
export function useChatStream(isEnabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isEnabled) return;
    let source: EventSource | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;

    const close = () => {
      clearTimeout(retryTimer);
      source?.close();
      source = undefined;
    };
    const openAfter = (delay: number) => {
      close();
      retryTimer = setTimeout(open, delay);
    };

    const handleEvent = (event: ChatStreamEvent) => {
      switch (event.event) {
        // The stream is no delivery guarantee, so every (re)connect catches up: open threads ask
        // only for what changed (changedAfter), and the sidebar lists refetch once.
        case 'ready': {
          failures = 0;
          void Promise.all([
            queryClient.invalidateQueries({ queryKey: chatKeys.conversations() }),
            queryClient.invalidateQueries({ queryKey: chatKeys.unread() }),
            queryClient.invalidateQueries({ queryKey: chatKeys.requests() }),
            ...activeChatThreadIds(queryClient).map((id) => syncChatThread(queryClient, id)),
          ]);
          return;
        }
        case 'message.created': {
          const { conversationId, changeSeq, message } = event.data;
          const senderId = message?.sender?.id;
          if (senderId) clearChatTyping(conversationId, senderId);
          const meId = queryClient.getQueryData<{ id: string }>(
            myProfileQueryOptions().queryKey,
          )?.id;
          const isOwn = Boolean(senderId && meId && senderId === meId);
          if (message?.seq != null) {
            patchConversationPreview(queryClient, conversationId, {
              ...(changeSeq != null ? { changeSeq } : {}),
              lastMessage: message as ChatMessage,
              lastSeq: message.seq,
              ...(message.changeSeq != null ? { changeSeq: message.changeSeq } : {}),
            });
          }
          if (isOwn) return;
          void syncChatThread(queryClient, conversationId);
          return void queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
        }
        // Typing and presence write the event into the cache: they come too often to refetch.
        case 'typing':
          return setChatTyping(event.data.conversationId, event.data.userId);
        case 'presence.updated': {
          const { userId, online, lastSeenAt = null } = event.data;
          return patchChatPresence(queryClient, userId, { online, lastSeenAt });
        }
        case 'message.updated':
          return void syncChatThread(queryClient, event.data.conversationId);
        case 'conversation.updated':
          return void refreshChatConversationRecord(queryClient, event.data.conversationId);
        // My own read moves the unread counts; another member's changes what the chat shows them as.
        case 'read.updated': {
          const { conversationId, userId, lastReadSeq } = event.data;
          const meId = queryClient.getQueryData<{ id: string }>(
            myProfileQueryOptions().queryKey,
          )?.id;
          if (userId === meId) {
            patchConversationPreview(queryClient, conversationId, { lastReadSeq });
            return void queryClient.invalidateQueries({ queryKey: chatKeys.unread() });
          }
          return patchConversationPreview(queryClient, conversationId, {
            peerLastReadSeq: lastReadSeq,
          });
        }
        case 'conversation.removed':
          return void forgetChatConversation(queryClient, event.data.conversationId);
        case 'reconnect':
          return openAfter(event.data.afterMs);
        // The session ended: stop, and let the profile refetch's 401 sign the student out.
        case 'auth_expired':
          close();
          return void queryClient.invalidateQueries({ queryKey: myProfileQueryOptions().queryKey });
      }
    };

    function open() {
      source = new EventSource('/api/chat/stream');
      for (const name of CHAT_STREAM_EVENTS) {
        source.addEventListener(name, (message: MessageEvent<string>) => {
          let data: unknown;
          try {
            data = message.data ? JSON.parse(message.data) : {};
          } catch {
            // a frame with broken JSON is dropped; the catch-up after the next reconnect covers it
            return;
          }
          const parsed = chatStreamEventSchema.safeParse({ event: name, data });
          if (parsed.success) handleEvent(parsed.data);
        });
      }
      source.addEventListener('error', () => {
        // The browser reopens a dropped stream on its own; a refused one (401, 429, 5xx) stays closed.
        if (source?.readyState !== EventSource.CLOSED) return;
        // A refused stream may be a lost session: the profile refetch's 401 signs the student out.
        void queryClient.invalidateQueries({ queryKey: myProfileQueryOptions().queryKey });
        const delay = Math.min(CHAT_STREAM_RETRY_MAX_MS, CHAT_STREAM_RETRY_BASE_MS * 2 ** failures);
        failures += 1;
        openAfter(delay / 2 + Math.random() * (delay / 2));
      });
    }

    // A hidden tab holds no stream: it counts toward the server's limit of 5 per student.
    const handleVisibilityChange = () => {
      if (document.hidden) close();
      else if (!source) open();
    };
    if (!document.hidden) open();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      close();
    };
  }, [isEnabled, queryClient]);
}
