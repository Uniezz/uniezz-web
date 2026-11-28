import { captureAnalytics, getChatDraft, setChatDraft, toast } from '@/utils';
import { onlineManager } from '@tanstack/react-query';
import { Paperclip, Send } from 'lucide-react';
import {
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useController, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { cn } from '@/ui/cn';
import { UIButton, UIEmojiPicker } from '@/ui/components';
import {
  MAX_CHAT_ATTACHMENTS,
  chatAttachmentAccept,
  isChatImage,
  textFormSchema,
  type TextFormSchema,
} from '@/schemas';
import { attachmentIds, useChatAttachments, useChatMention, useSendMessage } from '@/hooks';
import { ChatDraftAttachments } from './ChatDraftAttachments';
import { ChatMentionList } from './ChatMentionList';
import type { ChatPreviewState } from './ChatImagePreview';

export function ChatComposer({
  conversationId,
  isGroup,
  onPreview,
}: {
  conversationId: string;
  isGroup: boolean;
  onPreview: (preview: ChatPreviewState) => void;
}) {
  const { t } = useTranslation();
  const { control, handleSubmit, reset, getValues, setValue } = useForm<TextFormSchema>({
    resolver: zodResolver(textFormSchema),
    defaultValues: { text: getChatDraft(conversationId) },
    mode: 'onChange',
  });
  const [isMultiline, setIsMultiline] = useState(() => getChatDraft(conversationId).includes('\n'));
  const fileInput = useRef<HTMLInputElement>(null);
  const { attachments, isReady, add, remove, retry, take, restore, release } = useChatAttachments();
  const { mutate: send } = useSendMessage();
  // a controlled field: React Compiler keeps `register`'s ref, so a `reset` would leave it behind
  const {
    field: { ref: textRef, value: messageDraft, onChange: onTextChange, onBlur: onTextBlur },
  } = useController({ control, name: 'text' });
  const mention = useChatMention(conversationId, isGroup, (text) =>
    setValue('text', text, { shouldValidate: true }),
  );
  const hasContent = Boolean(messageDraft?.trim()) || attachments.length > 0;

  // Typed text stays when the student opens another chat and comes back.
  useEffect(() => setChatDraft(conversationId, messageDraft ?? ''), [conversationId, messageDraft]);

  function sendMessage(text: string) {
    // Offline, TanStack Query would pause the send without an error. The text and images stay here instead.
    if (!onlineManager.isOnline()) {
      captureAnalytics('message_send_failed', { stage: 'offline' });
      toast.error(t('chat.offline'));
      return;
    }
    const sent = take();
    // The message shows at once. When the send fails, the text and images come back to the composer.
    send(
      {
        conversationId,
        body: text || undefined,
        attachmentIds: attachmentIds(sent),
        clientId: crypto.randomUUID(),
      },
      {
        onSuccess: () => release(sent),
        // The toast comes from useSendMessage. Text typed since then is kept.
        onError: () => {
          if (!getValues('text').trim()) reset({ text });
          restore(sent);
        },
      },
    );
    reset({ text: '' });
    setIsMultiline(false);
  }

  const submitText = handleSubmit(
    ({ text }) => sendMessage(text),
    () => captureAnalytics('message_form_validation_failed'),
  );
  function submit(event?: { preventDefault: () => void }) {
    event?.preventDefault();
    // an image still uploading, or failed, keeps the message here
    if (!isReady) return;
    if (attachments.length && !messageDraft?.trim()) {
      sendMessage('');
      return;
    }
    void submitText();
  }

  function handleOpenImage(id: string) {
    const images = attachments.filter(({ file }) => isChatImage(file));
    onPreview({
      images: images.map(({ file, url }) => ({ url, name: file.name })),
      index: images.findIndex((draft) => draft.id === id),
    });
  }

  function handlePickFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    // the same file can be picked again
    event.target.value = '';
    add(files);
  }

  const handleAttach = () => fileInput.current?.click();

  // past one line, the field gets square corners
  const handleInput = (event: FormEvent<HTMLTextAreaElement>) =>
    setIsMultiline(event.currentTarget.scrollHeight > 48);

  function handleBlur() {
    onTextBlur();
    mention.fieldProps.onBlur();
  }

  // an open mention list takes the arrows, Enter and Escape; otherwise Enter sends
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing || mention.handleKeyDown(event)) return;
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      className={cn(
        'relative mx-5 mb-5 border border-white-10 bg-white-5 max-lg:mx-4 max-lg:mb-3',
        isMultiline || attachments.length > 0 ? 'rounded-2xl' : 'rounded-full',
      )}
      onSubmit={submit}
    >
      {mention.isOpen && (
        <ChatMentionList
          id={mention.listId}
          options={mention.options}
          activeIndex={mention.activeIndex}
          onPick={mention.pick}
        />
      )}
      <ChatDraftAttachments
        drafts={attachments}
        onOpenImage={handleOpenImage}
        onRetry={retry}
        onRemove={remove}
      />
      <div className="flex items-end gap-2 p-2 pl-4">
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={chatAttachmentAccept}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handlePickFiles}
        />
        <UIButton
          type="button"
          size="icon"
          bg="transparent"
          aria-label={t('app.attachFile')}
          disabled={attachments.length >= MAX_CHAT_ATTACHMENTS}
          className="shrink-0 text-secondary enabled:hover:bg-transparent enabled:hover:text-white"
          onClick={handleAttach}
        >
          <Paperclip size={20} aria-hidden="true" />
        </UIButton>
        <textarea
          autoComplete="off"
          aria-label={t('app.message')}
          ref={textRef}
          name="text"
          value={messageDraft}
          onChange={onTextChange}
          {...mention.fieldProps}
          onBlur={handleBlur}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={4000}
          placeholder={t('app.writeMessage')}
          className="field-sizing-content max-h-32 min-h-9.5 min-w-0 flex-1 resize-none bg-transparent p-2 text-body leading-[1.4] outline-none placeholder:truncate placeholder:text-secondary max-lg:text-base"
        />
        {/* a phone has emoji on its keyboard, as the app relies on */}
        <UIEmojiPicker className="shrink-0 max-lg:hidden" />
        {hasContent && (
          <UIButton
            type="submit"
            size="icon"
            bg="transparent"
            leftIcon={Send}
            aria-label={t('app.send')}
            disabled={!isReady}
            className="shrink-0 border-transparent enabled:hover:bg-transparent max-lg:rounded-full max-lg:bg-white max-lg:text-ink max-lg:enabled:hover:bg-white"
          >
            {''}
          </UIButton>
        )}
      </div>
    </form>
  );
}
