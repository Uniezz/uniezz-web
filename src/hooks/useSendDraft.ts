import type { ChatMessage } from '@/@types';
import { attachmentIds, setChatDraft } from '@/utils';
import { useChatAttachments } from './useChatAttachments';
import { useSendMessage } from './useChat';

/**
 * The text and images of an unsent message, and their send. The field clears at once; a failed send
 * puts the text back when nothing new was typed, and the images unless new ones were added.
 */
export function useSendDraft(
  conversationId: string,
  text: { get: () => string; set: (text: string) => void },
) {
  const { attachments, isReady, add, remove, retry, take, restore, release } = useChatAttachments();
  const { mutate } = useSendMessage();

  /** `onFailed` puts back what only the caller holds, such as the quote of a reply. */
  function send(body: string, replyTo?: ChatMessage, onFailed?: () => void) {
    const sent = take();
    text.set('');
    setChatDraft(conversationId, '');
    mutate(
      {
        conversationId,
        body: body || undefined,
        attachmentIds: sent.length ? attachmentIds(sent) : undefined,
        replyTo,
        clientId: crypto.randomUUID(),
      },
      {
        onSuccess: () => release(sent),
        // The toast and the saved draft come from useSendMessage.
        onError: () => {
          if (!text.get().trim()) text.set(body);
          restore(sent);
          onFailed?.();
        },
      },
    );
  }

  return { attachments, isReady, add, remove, retry, send };
}
