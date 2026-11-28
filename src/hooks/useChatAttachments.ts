import { useState } from 'react';

import i18n from '@/i18n';
import { MAX_CHAT_ATTACHMENTS, chatAttachmentSchema } from '@/schemas';
import { toast } from '@/utils/mutationProgress';
import { useUploadImage } from './useUploadImage';

export type ChatAttachment = {
  id: string;
  file: File;
  url: string;
  state: 'uploading' | 'done' | 'error';
  mediaId?: string;
};

/** The images of an unsent message. Each one uploads as soon as it is picked. */
export function useChatAttachments() {
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const { mutateAsync: uploadImage } = useUploadImage('chat', { showProgress: false });

  // An image removed during its upload is no longer in the list, so its result is dropped.
  const update = (id: string, patch: Partial<ChatAttachment>) =>
    setAttachments((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  function upload({ id, file }: ChatAttachment) {
    update(id, { state: 'uploading' });
    uploadImage(file).then(
      ({ mediaId }) => update(id, { state: 'done', mediaId }),
      () => update(id, { state: 'error' }),
    );
  }

  function add(picked: File[]) {
    // an image picked twice is skipped
    const files = picked.filter(
      (file) =>
        !attachments.some((item) => item.file.name === file.name && item.file.size === file.size),
    );
    if (!files.length) return;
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
      url: URL.createObjectURL(file),
      state: 'uploading' as const,
    }));
    setAttachments((list) => [...list, ...added]);
    added.forEach(upload);
  }

  function remove(id: string) {
    const removed = attachments.find((item) => item.id === id);
    if (removed) URL.revokeObjectURL(removed.url);
    setAttachments((list) => list.filter((item) => item.id !== id));
  }

  function retry(id: string) {
    const failed = attachments.find((item) => item.id === id);
    if (failed) upload(failed);
  }

  /** Empties the strip for a send. A failed send gives the images back with `restore`. */
  function take() {
    setAttachments([]);
    return attachments;
  }

  /** Images added since the send stay; otherwise the sent ones come back. */
  const restore = (sent: ChatAttachment[]) => setAttachments((list) => (list.length ? list : sent));

  const release = (sent: ChatAttachment[]) => sent.forEach(({ url }) => URL.revokeObjectURL(url));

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

export const attachmentIds = (sent: ChatAttachment[]) =>
  sent.flatMap(({ mediaId }) => mediaId ?? []);
