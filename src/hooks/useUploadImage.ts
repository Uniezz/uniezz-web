import { useMutation } from '@tanstack/react-query';
import { uploadImage } from '@/api';
import i18n from '@/i18n';

/** `showProgress: false` hides the loading toast, for a screen that shows the upload itself. */
export function useUploadImage(
  kind: Parameters<typeof uploadImage>[1],
  { showProgress = true }: { showProgress?: boolean } = {},
) {
  return useMutation({
    meta: {
      analyticsAction: 'image_upload',
      progress: showProgress ? () => i18n.t('progress.imageUpload') : undefined,
    },
    mutationKey: ['media', 'upload', kind],
    mutationFn: async (file: File) => ({ file, mediaId: await uploadImage(file, kind) }),
  });
}
