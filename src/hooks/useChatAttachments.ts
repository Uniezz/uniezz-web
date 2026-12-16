import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { apiErrorCode, uploadChatAttachment } from '@/api';
import i18n from '@/i18n';
import {
  MAX_CHAT_ATTACHMENTS,
  MAX_CHAT_FILE_BYTES,
  chatAttachmentSchema,
  isChatImage,
} from '@/schemas';
import type { ChatDraftAttachment } from '@/@types';
import { toast } from '@/utils';

/** The images and files of an unsent message. Each one uploads as soon as it is picked. */
export function useChatAttachments() {
  const [attachments, setAttachments] = useState<ChatDraftAttachment[]>([]);
  // The strip shows each upload, so there is no loading toast here.
  const { mutateAsync: upload } = useMutation({
    meta: { analyticsAction: 'image_upload' },
    mutationKey: ['media', 'upload', 'chat'],
    mutationFn: ({ id, file }: ChatDraftAttachment) =>
      uploadChatAttachment(file, (progress) => update(id, { progress })),
  });

  // An attachment removed during its upload is no longer in the list, so its result is dropped.
  const update = (id: string, patch: Partial<ChatDraftAttachment>) =>
    setAttachments((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  function start(attachment: ChatDraftAttachment) {
    const { id } = attachment;
    update(id, { state: 'uploading', progress: 0 });
    upload(attachment).then(
      (mediaId) => update(id, { state: 'done', mediaId }),
      (error) => {
        if (apiErrorCode(error) === 'invalid_upload') {
          toast.error(i18n.t('app.attachmentError'));
        }
        update(id, { state: 'error' });
      },
    );
  }

  function add(picked: File[]) {
    // a file picked twice is skipped
    const files = picked.filter(
      (file) =>
        !attachments.some((item) => item.file.name === file.name && item.file.size === file.size),
    );
    if (files.length < picked.length) toast.error(i18n.t('app.attachmentDuplicate'));
    if (!files.length) return;
    if (files.some((file) => file.size > MAX_CHAT_FILE_BYTES)) {
      toast.error(i18n.t('app.attachmentTooLarge'));
      return;
    }
    if (files.some((file) => !chatAttachmentSchema.safeParse(file).success)) {
      toast.error(i18n.t('app.attachmentError'));
      return;
    }
    if (attachments.length + files.length > MAX_CHAT_ATTACHMENTS) {
      toast.error(i18n.t('app.attachmentLimit', { max: MAX_CHAT_ATTACHMENTS }));
      return;
    }
    const added = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: isChatImage(file) ? URL.createObjectURL(file) : '',
      state: 'uploading' as const,
    }));
    setAttachments((list) => [...list, ...added]);
    added.forEach(start);
  }

  function remove(id: string) {
    const removed = attachments.find((item) => item.id === id);
    if (removed?.url) URL.revokeObjectURL(removed.url);
    setAttachments((list) => list.filter((item) => item.id !== id));
  }

  function retry(id: string) {
    const failed = attachments.find((item) => item.id === id);
    if (failed) start(failed);
  }

  /** Empties the strip for a send. A failed send gives the attachments back with `restore`. */
  function take() {
    setAttachments([]);
    return attachments;
  }

  /** Attachments added since the send stay; otherwise the sent ones come back. */
  const restore = (sent: ChatDraftAttachment[]) =>
    setAttachments((list) => (list.length ? list : sent));

  const release = (sent: ChatDraftAttachment[]) =>
    sent.forEach(({ url }) => url && URL.revokeObjectURL(url));

  return {
    attachments,
    isReady: attachments.every(({ state }) => state === 'done'),
    add,
    remove,
    retry,
    take,
    restore,
    release,
  };
}
