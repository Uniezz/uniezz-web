import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { CHAT_STREAM_EVENTS, type ChatStreamEvent, chatStreamEventSchema } from '@/schemas';
import { chatKeys, clearChatTyping, patchChatPresence, setChatTyping } from '@/utils';
import { catchUpChatThread, forgetChatConversation, refetchChatConversation } from './useChat';
import { myProfileQueryOptions } from './useMyProfile';

// a refused stream (a 5xx or 429) is opened again after 1 s, then 2, 4… up to a minute, with jitter
const RETRY_BASE_MS = 1000;
const RETRY_MAX_MS = 60_000;

/**
 * Keeps GET /chat/stream open while the tab is visible, and refetches what each event changed, so a
 * message from someone else shows without a reload. The session cookie goes with the request, and the
 * browser reopens a dropped stream itself.
 * shortcut: events refetch instead of writing their data into the cache; patch the cache if the requests cost too much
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
        // The stream is no delivery guarantee, so every (re)connect catches up: loaded threads ask
        // only for what changed (changedAfter), and the other chat queries refetch where shown.
        case 'ready': {
          failures = 0;
          void queryClient.invalidateQueries({
            predicate: ({ queryKey }) =>
              queryKey[0] === chatKeys.all[0] && queryKey[1] !== 'messages',
          });
          const threadIds = queryClient
            .getQueryCache()
            .findAll({ queryKey: [...chatKeys.all, 'messages'] })
            .map(({ queryKey }) => String(queryKey[2]));
          return void Promise.all(
            [...new Set(threadIds)].map((id) => catchUpChatThread(queryClient, id)),
          );
        }
        case 'message.created': {
          const senderId = event.data.message?.sender?.id;
          if (senderId) clearChatTyping(event.data.conversationId, senderId);
          return void refetchChatConversation(queryClient, event.data.conversationId);
        }
        // Typing and presence write the event into the cache: they come too often to refetch.
        case 'typing':
          return setChatTyping(event.data.conversationId, event.data.userId);
        case 'presence.updated': {
          const { userId, online, lastSeenAt = null } = event.data;
          return patchChatPresence(queryClient, userId, { online, lastSeenAt });
        }
        case 'message.updated':
        case 'conversation.updated':
          return void refetchChatConversation(queryClient, event.data.conversationId);
        // My own read moves the unread counts; another member's changes what the chat shows them as.
        case 'read.updated':
          return void refetchChatConversation(queryClient, event.data.conversationId);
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
        const delay = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** failures);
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
