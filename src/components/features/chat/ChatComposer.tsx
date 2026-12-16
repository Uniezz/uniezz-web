import {
  authorName,
  captureAnalytics,
  chatMessageText,
  getChatDraft,
  setChatDraft,
  toast,
} from '@/utils';
import { onlineManager } from '@tanstack/react-query';
import { CalendarDays, FileText, Image, ListChecks, Paperclip, Send } from 'lucide-react';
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
import { UIButton, UIEmojiPicker, UIMenu } from '@/ui/components';
import {
  MAX_CHAT_ATTACHMENTS,
  chatAttachmentAccept,
  chatImageAccept,
  isChatImage,
  textFormSchema,
  type TextFormSchema,
} from '@/schemas';
import type { ChatMessageView } from '@/@types';
import { useDropdown, useEditMessage, useSendChatTyping, useSendDraft } from '@/hooks';
import { ChatComposerBar } from './ChatComposerBar';
import { ChatDraftAttachments } from './ChatDraftAttachments';
import { ChatEventDialog } from './ChatEventDialog';
import { ChatPollDialog } from './ChatPollDialog';
import type { UIImagePreviewState } from '@/ui/components';

export function ChatComposer({
  conversationId,
  onPreview,
  onSend,
  onSendText,
  reply,
  onReplyChange,
  editing,
  onEditingChange,
  isGroup = false,
}: {
  /** The conversation, or the draft key of a first message. */
  conversationId: string;
  /** A group can also get events. */
  isGroup?: boolean;
  onPreview: (preview: UIImagePreviewState) => void;
  onSend?: () => void;
  /** A first message goes out as a request instead, text only; resolves true once sent. */
  onSendText?: (text: string) => Promise<boolean>;
  /** The message being answered, quoted over the field. */
  reply?: ChatMessageView | null;
  onReplyChange?: (message: ChatMessageView | null) => void;
  /** My message whose text the field holds instead of the draft. */
  editing?: ChatMessageView | null;
  onEditingChange?: (message: ChatMessageView | null) => void;
}) {
  const { t } = useTranslation();
  const { control, handleSubmit, reset, getValues } = useForm<TextFormSchema>({
    resolver: zodResolver(textFormSchema),
    defaultValues: { text: getChatDraft(conversationId) },
    mode: 'onChange',
  });
  const [isMultiline, setIsMultiline] = useState(() => getChatDraft(conversationId).includes('\n'));
  const photoInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { attachments, isReady, add, remove, retry, send } = useSendDraft(conversationId, {
    get: () => getValues('text'),
    set: (text) => reset({ text }),
  });
  // a controlled field: React Compiler keeps `register`'s ref, so a `reset` would leave it behind
  const {
    field: { ref: textRef, value: messageDraft, onChange: onTextChange, onBlur: onTextBlur },
  } = useController({ control, name: 'text' });
  const hasContent = Boolean(messageDraft?.trim()) || (attachments.length > 0 && !editing);
  const textArea = useRef<HTMLTextAreaElement | null>(null);

  const { mutate: editMessage, isPending: isEditing } = useEditMessage();
  const sendTyping = useSendChatTyping(onSendText ? '' : conversationId);

  // picking Reply moves the caret here, as in the app
  useEffect(() => {
    if (reply) textArea.current?.focus();
  }, [reply]);

  // Editing borrows the field, and the draft comes back when it ends.
  useEffect(() => {
    reset({ text: editing ? (editing.body ?? '') : getChatDraft(conversationId) });
    if (editing) textArea.current?.focus();
  }, [editing, conversationId, reset]);

  function sendMessage(text: string) {
    if (editing) {
      if (text.trim() === editing.body?.trim()) onEditingChange?.(null);
      else
        editMessage(
          { id: editing.id, conversationId: editing.conversationId, body: text },
          { onSuccess: () => onEditingChange?.(null) },
        );
      return;
    }
    // Offline, TanStack Query would pause the send without an error. The text and images stay here instead.
    if (!onlineManager.isOnline()) {
      captureAnalytics('message_send_failed', { stage: 'offline' });
      toast.error(t('chat.offline'));
      return;
    }
    if (onSendText) {
      void onSendText(text).then((sent) => sent && reset({ text: '' }));
      return;
    }
    // The message shows at once. When the send fails, the text and images come back to the composer.
    onSend?.();
    const quoted = reply ?? undefined;
    onReplyChange?.(null);
    send(text, quoted, () => onReplyChange?.(quoted ?? null));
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
    // the draft's images wait while a message is edited
    if (attachments.length && !messageDraft?.trim() && !editing) {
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

  const {
    ref: attachRef,
    isOpen: isAttachOpen,
    toggle: toggleAttach,
    close: closeAttach,
  } = useDropdown();
  const [choice, setChoice] = useState<'poll' | 'event' | null>(null);
  const attachOptions = [
    ...(attachments.length < MAX_CHAT_ATTACHMENTS
      ? [
          { value: 'photo', label: t('chat.photo'), Icon: Image },
          { value: 'file', label: t('chat.file'), Icon: FileText },
        ]
      : []),
    { value: 'poll', label: t('chat.poll'), Icon: ListChecks },
    ...(isGroup ? [{ value: 'event', label: t('chat.event'), Icon: CalendarDays }] : []),
  ];
  function handleAttach(value: string) {
    closeAttach();
    if (value === 'photo') photoInput.current?.click();
    if (value === 'file') fileInput.current?.click();
    if (value === 'poll' || value === 'event') setChoice(value);
  }
  const handleChoiceSent = () => {
    onSend?.();
    setIsMultiline(false);
  };

  // past one line, the field gets square corners
  const handleInput = (event: FormEvent<HTMLTextAreaElement>) =>
    setIsMultiline(event.currentTarget.scrollHeight > 48);

  // Typed text stays when the student opens another chat and comes back.
  function handleTextChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onTextChange(event);
    if (editing) return;
    setChatDraft(conversationId, event.target.value);
    if (event.target.value.trim()) sendTyping();
  }

  // Enter sends; Shift+Enter adds a line
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <>
      <form
        className={cn(
          'mx-5 mb-5 min-w-0 border border-white-10 bg-white-5',
          isMultiline || attachments.length > 0 || reply || editing
            ? 'rounded-2xl'
            : 'rounded-full',
        )}
        onSubmit={submit}
      >
        {editing && (
          <ChatComposerBar
            title={t('chat.editing')}
            text={chatMessageText(editing, t)}
            cancelLabel={t('chat.editCancel')}
            onCancel={() => onEditingChange?.(null)}
          />
        )}
        {reply && (
          <ChatComposerBar
            title={t('chat.replyTo', {
              name: reply.sender.deleted
                ? t('app.accountDeleted')
                : authorName(reply.sender) || t('apiState.student'),
            })}
            text={chatMessageText(reply, t)}
            cancelLabel={t('chat.replyCancel')}
            onCancel={() => onReplyChange?.(null)}
          />
        )}
        {!editing && (
          <ChatDraftAttachments
            drafts={attachments}
            onOpenImage={handleOpenImage}
            onRetry={retry}
            onRemove={remove}
          />
        )}
        <div className="flex min-w-0 items-end gap-2 p-2 pl-4">
          <input
            ref={photoInput}
            type="file"
            multiple
            accept={chatImageAccept}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handlePickFiles}
          />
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
          {!onSendText && !editing && (
            <div
              ref={attachRef}
              className="relative flex shrink-0"
              data-dropdown-open={isAttachOpen || undefined}
              onKeyDown={(event) => event.key === 'Escape' && closeAttach()}
            >
              <UIButton
                type="button"
                size="icon"
                bg="transparent"
                aria-label={t('app.attachFile')}
                aria-expanded={isAttachOpen}
                className="text-secondary enabled:hover:bg-transparent enabled:hover:text-white"
                onClick={toggleAttach}
              >
                <Paperclip size={20} aria-hidden="true" />
              </UIButton>
              {isAttachOpen && (
                <UIMenu
                  className="right-auto left-0"
                  options={attachOptions}
                  value=""
                  onSelect={handleAttach}
                />
              )}
            </div>
          )}
          <textarea
            autoComplete="off"
            aria-label={t('app.message')}
            ref={(element) => {
              textRef(element);
              textArea.current = element;
            }}
            name="text"
            value={messageDraft}
            onChange={handleTextChange}
            onBlur={onTextBlur}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            rows={1}
            maxLength={4000}
            placeholder={t('app.writeMessage')}
            className="field-sizing-content max-h-32 min-h-9.5 min-w-0 flex-1 resize-none bg-transparent p-2 text-body leading-[1.4] outline-none placeholder:truncate placeholder:text-secondary"
          />
          {/* a phone has emoji on its keyboard, as the app relies on */}
          <UIEmojiPicker className="shrink-0" />
          {hasContent && (
            <UIButton
              type="submit"
              size="icon"
              bg="transparent"
              leftIcon={Send}
              aria-label={t('app.send')}
              disabled={!isReady || isEditing}
              className="shrink-0 border-transparent enabled:hover:bg-transparent"
            >
              {''}
            </UIButton>
          )}
        </div>
      </form>
      <ChatPollDialog
        conversationId={conversationId}
        open={choice === 'poll'}
        onOpenChange={(open) => !open && setChoice(null)}
        onSend={handleChoiceSent}
      />
      <ChatEventDialog
        conversationId={conversationId}
        open={choice === 'event'}
        onOpenChange={(open) => !open && setChoice(null)}
        onSend={handleChoiceSent}
      />
    </>
  );
}
