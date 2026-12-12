import type {
  BanUserInput,
  DecideVerificationInput,
  ModerationDecision,
  ReportDecisionInput,
} from '@/@types';
import { api } from './client';

export async function getPendingReports(cursor?: string) {
  const { data } = await api.GET('/moderation/reports', { params: { query: { cursor } } });
  return data!;
}

export async function updateReport({ id, status }: ReportDecisionInput) {
  const { data } = await api.PATCH('/moderation/reports/{id}', {
    params: { path: { id } },
    body: { status },
  });
  return data!;
}

export async function removePost(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/posts/{id}', { params: { path: { id }, query } });
}

export async function removeComment(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/comments/{id}', { params: { path: { id }, query } });
}

export async function removeFile(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/files/{id}', { params: { path: { id }, query } });
}

export async function removeCourse(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/courses/{id}', { params: { path: { id }, query } });
}

export async function removeCourseComment(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/course-comments/{id}', { params: { path: { id }, query } });
}

export async function removeProfessorReview(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/professor-reviews/{id}', { params: { path: { id }, query } });
}

/** Leaves a "Message deleted" tombstone in the chat, as the sender's delete does. */
export async function removeChatMessage(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/messages/{id}', { params: { path: { id }, query } });
}

export async function removeDormReview(id: string, query: ModerationDecision) {
  await api.DELETE('/moderation/dorm-reviews/{id}', { params: { path: { id }, query } });
}

export async function getBan(id: string) {
  const { data } = await api.GET('/moderation/users/{id}/ban', { params: { path: { id } } });
  return data!;
}

export async function banUser({ id, ...query }: BanUserInput) {
  await api.PUT('/moderation/users/{id}/ban', { params: { path: { id }, query } });
}

export async function unbanUser(id: string) {
  await api.DELETE('/moderation/users/{id}/ban', { params: { path: { id } } });
}

export async function getModerationActions(cursor?: string) {
  const { data } = await api.GET('/moderation/actions', { params: { query: { cursor } } });
  return data!;
}

export async function getModerators(cursor?: string) {
  const { data } = await api.GET('/moderation/moderators', { params: { query: { cursor } } });
  return data!;
}

export async function grantModerator(id: string) {
  await api.PUT('/moderation/moderators/{id}', { params: { path: { id } } });
}

export async function revokeModerator(id: string) {
  await api.DELETE('/moderation/moderators/{id}', { params: { path: { id } } });
}

export async function getUnreviewedImages(cursor?: string) {
  const { data } = await api.GET('/media/images', { params: { query: { cursor } } });
  return data!;
}

export async function markImageReviewed(id: string) {
  await api.PUT('/media/images/{id}/review', { params: { path: { id } } });
}

export async function removeImage(id: string) {
  await api.DELETE('/media/images/{id}', { params: { path: { id } } });
}

export async function getPendingVerifications(cursor?: string) {
  const { data } = await api.GET('/moderation/verifications', { params: { query: { cursor } } });
  return data!;
}

export async function decideVerification({ id, ...body }: DecideVerificationInput) {
  await api.PUT('/moderation/verifications/{id}/decision', { params: { path: { id } }, body });
}

export async function revokeVerification(id: string) {
  await api.DELETE('/moderation/users/{id}/verification', { params: { path: { id } } });
}
