import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  addDormPhoto,
  approveDormPhoto,
  createDorm,
  deleteDormPhoto,
  deleteGoogleReview,
  getDormGoogleReviews,
  getDormPhotos,
  getDorms,
  getPendingDormPhotos,
  importDormFromGoogle,
  replaceDorm,
  setDormPhotoCover,
  unsetDormPhotoCover,
} from '@/api';
import i18n from '@/i18n';

export function useDorms() {
  return useInfiniteQuery({
    queryKey: ['housing', 'dorms'],
    queryFn: ({ pageParam }) => getDorms(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Tab switches remount the list; mutations invalidate it, so 5 minutes is fresh enough.
    staleTime: 5 * 60_000,
  });
}

export function useCreateDorm() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'dorm_create', progress: () => i18n.t('progress.dormSave') },
    mutationFn: createDorm,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing', 'dorms'] });
    },
  });
}

export function useReplaceDorm() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'dorm_update', progress: () => i18n.t('progress.dormSave') },
    mutationFn: replaceDorm,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing', 'dorms'] });
    },
  });
}

// The import runs in the background for a few minutes, so nothing is refetched now.
export function useImportDormFromGoogle() {
  return useMutation({
    meta: { analyticsAction: 'dorm_google_import', progress: () => i18n.t('progress.dormImport') },
    mutationFn: importDormFromGoogle,
  });
}

// A moderator's photo is approved at once and may become the cover.
export function useAddDormPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'dorm_photo_add', progress: () => i18n.t('progress.dormPhotoAdd') },
    mutationFn: addDormPhoto,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing', 'dorms'] });
    },
  });
}

// Approved photos only, newest first; the first is the cover.
export function useDormPhotos(dormId: string) {
  return useInfiniteQuery({
    queryKey: ['housing', 'photos', 'dorm', dormId],
    queryFn: ({ pageParam }) => getDormPhotos(dormId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

// Student proposals and Google imports of every dorm, newest first.
export function usePendingDormPhotos() {
  return useInfiniteQuery({
    queryKey: ['housing', 'photos', 'pending'],
    queryFn: ({ pageParam }) => getPendingDormPhotos(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useApproveDormPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'dorm_photo_approve',
      progress: () => i18n.t('progress.dormPhotoApprove'),
    },
    mutationFn: approveDormPhoto,
    // On failure too: another moderator may have handled it already.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing'] });
    },
  });
}

export function useDeleteDormPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'dorm_photo_delete',
      progress: () => i18n.t('progress.dormPhotoDelete'),
    },
    mutationFn: deleteDormPhoto,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing'] });
    },
  });
}

export function useDormGoogleReviews(dormId: string) {
  return useInfiniteQuery({
    queryKey: ['housing', 'google-reviews', dormId],
    queryFn: ({ pageParam }) => getDormGoogleReviews(dormId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
}

// A deleted Google review stays hidden after later imports too.
export function useDeleteGoogleReview() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'dorm_google_review_delete',
      progress: () => i18n.t('progress.dormGoogleReviewDelete'),
    },
    mutationFn: deleteGoogleReview,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing', 'google-reviews'] });
    },
  });
}

// The cover comes first in the dorm's photos and becomes its coverUrl.
export function useSetDormPhotoCover() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'dorm_cover_set', progress: () => i18n.t('progress.dormCoverSet') },
    mutationFn: setDormPhotoCover,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing'] });
    },
  });
}

// The cover goes back to the newest approved photo.
export function useUnsetDormPhotoCover() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'dorm_cover_unset',
      progress: () => i18n.t('progress.dormCoverUnset'),
    },
    mutationFn: unsetDormPhotoCover,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['housing'] });
    },
  });
}
