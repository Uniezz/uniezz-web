import type { MediaContentType, MediaKind } from '@/@types';
import {
  MAX_CHAT_FILE_BYTES,
  MAX_CHAT_FILE_NAME_LENGTH,
  MAX_CHAT_IMAGE_BYTES,
  isChatImage,
  resolveChatFileContentType,
  studyMaterialFileSchema,
} from '@/schemas';
import { compressImage } from '@/utils';
import { api } from './client';

type UploadProgress = (percent: number) => void;

export async function uploadImage(picked: File, kind: MediaKind, onProgress?: UploadProgress) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) {
    throw new Error('Invalid image');
  }
  // an avatar is only ever shown small
  const file = await compressImage(picked, kind === 'avatar' ? 1024 : 2048);
  if (file.size === 0 || file.size > (kind === 'avatar' ? 5 : 10) * 1024 * 1024) {
    throw new Error('Invalid image');
  }
  return uploadFile(file, kind, onProgress);
}

export async function uploadStudyMaterial(file: File) {
  studyMaterialFileSchema.parse(file);
  return uploadFile(file, 'exam');
}

export async function uploadChatAttachment(picked: File, onProgress?: UploadProgress) {
  if (isChatImage(picked)) {
    if (picked.size === 0 || picked.size > MAX_CHAT_IMAGE_BYTES) {
      throw new Error('Invalid attachment');
    }
    return uploadImage(picked, 'chat', onProgress);
  }
  const contentType = resolveChatFileContentType(picked);
  const fileName = picked.name.trim();
  if (
    !contentType ||
    picked.size === 0 ||
    picked.size > MAX_CHAT_FILE_BYTES ||
    !fileName ||
    fileName.length > MAX_CHAT_FILE_NAME_LENGTH
  ) {
    throw new Error('Invalid attachment');
  }
  return uploadFile(picked, 'chat', onProgress, { contentType, fileName });
}

async function uploadFile(
  file: File,
  kind: MediaKind,
  onProgress?: UploadProgress,
  options?: { contentType?: MediaContentType; fileName?: string },
) {
  const { data } = await api.POST('/media/uploads', {
    body: {
      kind,
      size: file.size,
      contentType: options?.contentType ?? (file.type as MediaContentType),
      ...(options?.fileName ? { fileName: options.fileName } : {}),
    },
  });
  await putFile(data!.uploadUrl, data!.headers, file, onProgress);
  return data!.mediaId;
}

/** XHR and not fetch, because only XHR reports how much of the file is sent. It sends no cookies. */
function putFile(
  url: string,
  headers: Record<string, string>,
  file: File,
  onProgress?: UploadProgress,
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', url);
    Object.entries(headers).forEach(([name, value]) => request.setRequestHeader(name, value));
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () =>
      request.status >= 200 && request.status < 300
        ? resolve()
        : reject(new Error('Media upload failed'));
    request.onerror = () => reject(new Error('Media upload failed'));
    request.send(file);
  });
}
