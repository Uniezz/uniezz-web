import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { uploadImage } from '@/api';
import i18n from '@/i18n';
import { MAX_CHAT_ATTACHMENTS, chatAttachmentSchema } from '@/schemas';
import { toast } from '@/utils/mutationProgress';

export type ChatAttachment = {
  id: string;
  file: File;
  url: string;
  state: 'uploading' | 'done' | 'error';
  /** 0–100 while it uploads */
  progress?: number;
  mediaId?: string;
};

/** The images of an unsent message. Each one uploads as soon as it is picked. */
export function useChatAttachments() {
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  // The strip shows each upload, so there is no loading toast here.
  const { mutateAsync: upload } = useMutation({
    meta: { analyticsAction: 'image_upload' },
    mutationKey: ['media', 'upload', 'chat'],
    mutationFn: ({ id, file }: ChatAttachment) =>
      uploadImage(file, 'chat', (progress) => update(id, { progress })),
  });

  // An image removed during its upload is no longer in the list, so its result is dropped.
  const update = (id: string, patch: Partial<ChatAttachment>) =>
    setAttachments((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  function start(attachment: ChatAttachment) {
    const { id } = attachment;
    update(id, { state: 'uploading', progress: 0 });
    upload(attachment).then(
      (mediaId) => update(id, { state: 'done', mediaId }),
      () => update(id, { state: 'error' }),
    );
  }

  function add(picked: File[]) {
    // an image picked twice is skipped
    const files = picked.filter(
      (file) =>
        !attachments.some((item) => item.file.name === file.name && item.file.size === file.size),
    );
    if (files.length < picked.length) toast.error(i18n.t('app.attachmentDuplicate'));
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
    added.forEach(start);
  }

  function remove(id: string) {
    const removed = attachments.find((item) => item.id === id);
    if (removed) URL.revokeObjectURL(removed.url);
    setAttachments((list) => list.filter((item) => item.id !== id));
  }

  function retry(id: string) {
    const failed = attachments.find((item) => item.id === id);
    if (failed) start(failed);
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
