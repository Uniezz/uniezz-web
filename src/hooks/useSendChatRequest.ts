import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiRequestError, apiErrorCode } from '@/api';
import { apiErrorKey, CHAT_MESSAGE_MAX_LENGTH, setChatDraft, toast } from '@/utils';
import { useCreateChatRequest } from './useChat';

/** The draft key of a first message to a student who has no conversation with you yet. */
export const chatRequestDraftKey = (userId: string) => `request:${userId}`;

/**
 * Sends the first message to a student who is not a connection: it goes out as a message request,
 * which creates the conversation. Resolves true once it is sent.
 */
export function useSendChatRequest(userId: string, name: string, onCreated: (id: string) => void) {
  const { t } = useTranslation();
  const { mutateAsync: createRequest, isPending } = useCreateChatRequest();
  // the same text retried keeps its key, so the server creates one request
  const request = useRef<{ body: string; key: string } | null>(null);
  const [isUnavailable, setIsUnavailable] = useState(false);

  async function sendRequest(text: string) {
    const body = text.trim();
    if (!body || [...body].length > CHAT_MESSAGE_MAX_LENGTH || /https?:\/\/|www\./i.test(body)) {
      toast.error(t('chat.requestRules'));
      return false;
    }
    if (request.current?.body !== body) request.current = { body, key: crypto.randomUUID() };
    try {
      const { id } = await createRequest({ userId, body, key: request.current.key });
      setChatDraft(chatRequestDraftKey(userId), '');
      onCreated(id);
      return true;
    } catch (error) {
      const status = error instanceof ApiRequestError ? error.status : undefined;
      if (status === 404) setIsUnavailable(true);
      toast.error(
        t(
          status === 404
            ? 'chat.unavailable'
            : status === 429
              ? 'chat.limitReached'
              : apiErrorCode(error) === 'request_pending'
                ? 'chat.requestWaiting'
                : status === 422 || apiErrorCode(error) === 'invalid_input'
                  ? 'chat.requestRules'
                  : apiErrorKey(error),
          { name },
        ),
      );
      return false;
    }
  }

  return { sendRequest, isPending, isUnavailable };
}
