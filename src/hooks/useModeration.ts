import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  banUser,
  decideVerification,
  getBan,
  getModerationActions,
  getModerators,
  getPendingReports,
  getPendingVerifications,
  getUnreviewedImages,
  grantModerator,
  markImageReviewed,
  removeComment,
  removeCourse,
  removeCourseComment,
  removeDormReview,
  removeProfessorReview,
  removeChatMessage,
  removeFile,
  removeImage,
  removePost,
  revokeModerator,
  revokeVerification,
  unbanUser,
  updateReport,
} from '@/api';
import type { RemovableTarget, RemoveContentInput } from '@/@types';
import i18n from '@/i18n';

export function usePendingReports() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'reports'],
    queryFn: ({ pageParam }) => getPendingReports(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Several moderators work the same queue, so it refreshes every minute and on refocus.
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

// Oldest first; an image leaves the queue once it is marked checked or removed.
export function useUnreviewedImages() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'images'],
    queryFn: ({ pageParam }) => getUnreviewedImages(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useMarkImageReviewed() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'image_review', progress: () => i18n.t('progress.imageReview') },
    mutationFn: markImageReviewed,
    // On failure too: another moderator may have checked it already.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'images'] });
    },
  });
}

// A removed image disappears everywhere: avatars, banners and feed posts.
export function useRemoveImage() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'image_remove', progress: () => i18n.t('progress.imageRemove') },
    mutationFn: removeImage,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'images'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      void queryClient.invalidateQueries({ queryKey: ['profiles'] });
    },
  });
}

// Admins only: the log tab renders for admins alone.
export function useModerationActions() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'actions'],
    queryFn: ({ pageParam }) => getModerationActions(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Tab switches remount the list; mutations invalidate it, so 5 minutes is fresh enough.
    staleTime: 5 * 60_000,
  });
}

// Admins only: the moderators tab renders for admins alone.
export function useModerators() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'moderators'],
    queryFn: ({ pageParam }) => getModerators(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Tab switches remount the list; mutations invalidate it, so 5 minutes is fresh enough.
    staleTime: 5 * 60_000,
  });
}

export function useBan(userId: string) {
  return useQuery({
    queryKey: ['moderation', 'ban', userId],
    queryFn: () => getBan(userId),
  });
}

// Settling a report also settles every other pending report on the same target.
export function useReviewReport() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'report_review', progress: () => i18n.t('progress.reportReview') },
    mutationFn: (id: string) => updateReport({ id, status: 'reviewed' }),
    // On failure too: another moderator may have settled it already.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'reports'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}

export function useDismissReport() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'report_dismiss', progress: () => i18n.t('progress.reportDismiss') },
    mutationFn: (id: string) => updateReport({ id, status: 'dismissed' }),
    // On failure too: another moderator may have settled it already.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'reports'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}

// Removal also marks the content's pending reports reviewed and drops it from feed and study lists.
export function useRemoveContent() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'content_remove', progress: () => i18n.t('progress.contentRemove') },
    mutationFn: ({ type, id, ...decision }: RemoveContentInput) => {
      const remove = {
        post: removePost,
        comment: removeComment,
        file: removeFile,
        course: removeCourse,
        course_comment: removeCourseComment,
        professor_review: removeProfessorReview,
        message: removeChatMessage,
        dorm_review: removeDormReview,
      } satisfies Record<RemovableTarget, typeof removePost>;
      return remove[type](id, decision);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'reports'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      void queryClient.invalidateQueries({ queryKey: ['study'] });
      void queryClient.invalidateQueries({ queryKey: ['housing'] });
    },
  });
}

// A ban also marks pending reports about the student reviewed.
export function useBanUser() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'user_ban', progress: () => i18n.t('progress.userBan') },
    mutationFn: banUser,
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'reports'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'ban', id] });
    },
  });
}

export function useUnbanUser() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'user_unban', progress: () => i18n.t('progress.userUnban') },
    mutationFn: unbanUser,
    onSuccess: (_, userId) => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'ban', userId] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}

export function useGrantModerator() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'moderator_grant', progress: () => i18n.t('progress.moderatorGrant') },
    mutationFn: grantModerator,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'moderators'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}

export function useRevokeModerator() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'moderator_revoke',
      progress: () => i18n.t('progress.moderatorRevoke'),
    },
    mutationFn: revokeModerator,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'moderators'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}

// Oldest first; photo links expire after 10 minutes, so the minute refresh keeps them working.
export function usePendingVerifications() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'verifications'],
    queryFn: ({ pageParam }) => getPendingVerifications(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useDecideVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'verification_decide',
      progress: () => i18n.t('progress.verificationDecide'),
    },
    mutationFn: decideVerification,
    // On failure too: another moderator may have decided it already.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'verifications'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}

// Only photo verifications can be taken back; the student can then send a new request.
export function useRevokeVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: {
      analyticsAction: 'verification_revoke',
      progress: () => i18n.t('progress.verificationRevoke'),
    },
    mutationFn: revokeVerification,
    onSuccess: (_, userId) => {
      void queryClient.invalidateQueries({ queryKey: ['profiles', userId] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'actions'] });
    },
  });
}
