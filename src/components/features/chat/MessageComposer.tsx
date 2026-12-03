import { ArrowUp, Plus } from 'lucide-react';
import { useEffect, useRef, type ChangeEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { UIButton } from '@/ui/components';
import type { ChatDraftAttachment } from '@/@types';
import { chatAttachmentAccept } from '@/schemas';
import { CHAT_MESSAGE_MAX_LENGTH, MAX_CHAT_PHOTOS } from '@/utils';
import { DraftPhotos } from './DraftPhotos';

/**
 * Phone-only: the mobile app's MessageComposer — a glass attach button, a growing glass field and a
 * white send circle. Return adds a line; only Send sends.
 */
export function MessageComposer({
  text,
  onTextChange,
  photos,
  onAddPhotos,
  onRetryPhoto,
  onRemovePhoto,
  isAttachHidden,
  isSendDisabled,
  onSend,
  onOpenPhoto,
  bar,
}: {
  text: string;
  onTextChange: (text: string) => void;
  photos: ChatDraftAttachment[];
  onAddPhotos: (files: File[]) => void;
  onRetryPhoto: (id: string) => void;
  onRemovePhoto: (id: string) => void;
  /** a request's first message is text only */
  isAttachHidden: boolean;
  isSendDisabled: boolean;
  onSend: () => void;
  onOpenPhoto: (index: number) => void;
  /** A line over the field, such as the quote of a reply; showing one focuses the field. */
  bar?: ReactNode;
}) {
  const { t } = useTranslation();
  const fileInput = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const hasBar = Boolean(bar);
  useEffect(() => {
    if (hasBar) field.current?.focus();
  }, [hasBar]);
  const isAttachDisabled = photos.length >= MAX_CHAT_PHOTOS;

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    onAddPhotos(files);
  };
  const handleAttach = () => fileInput.current?.click();

  return (
    <div>
      {bar && <div className="mb-2 rounded-2xl glass">{bar}</div>}
      {photos.length > 0 && (
        <DraftPhotos
          photos={photos}
          onOpen={onOpenPhoto}
          onRetry={onRetryPhoto}
          onRemove={onRemovePhoto}
        />
      )}
      <div className="flex items-end gap-2">
        {!isAttachHidden && (
          <>
            <input
              ref={fileInput}
              type="file"
              multiple
              accept={chatAttachmentAccept}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handlePick}
            />
            <UIButton
              size="square"
              bg="glass"
              aria-label={t('app.attachFile')}
              disabled={isAttachDisabled}
              onClick={handleAttach}
              className="size-11 text-white-80"
            >
              <Plus size={20} aria-hidden="true" />
            </UIButton>
          </>
        )}
        <div className="flex max-h-30 min-h-11 min-w-0 flex-1 items-center rounded-[22px] px-4 glass">
          <textarea
            ref={field}
            autoComplete="off"
            aria-label={t('app.message')}
            placeholder={t('app.message')}
            enterKeyHint="enter"
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            rows={1}
            maxLength={isAttachHidden ? undefined : CHAT_MESSAGE_MAX_LENGTH}
            className="field-sizing-content max-h-29.5 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-[22px] text-white outline-none placeholder:text-white-60"
          />
        </div>
        <button
          type="button"
          aria-label={t('app.send')}
          data-ph-capture-attribute-label="Send message"
          disabled={isSendDisabled}
          onClick={onSend}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink focus-visible:outline-2 focus-visible:outline-blue disabled:opacity-50"
        >
          <ArrowUp size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
