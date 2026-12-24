import type { TFunction } from 'i18next';
import { apiErrorCode } from '@/api/errors';
import type {
  ModerationGround,
  QueuedReport,
  RemovableTarget,
  VerificationDeclineReason,
} from '@/@types';

const reportReasonLabels = {
  spam: 'report.spam',
  harassment: 'report.harassment',
  inappropriate: 'report.inappropriate',
  hate_speech: 'report.hateSpeech',
  other: 'report.other',
} as const satisfies Record<QueuedReport['reason'], string>;

/** The removal or ban reason matching a report's reason, if there is one. */
export const reportGround = (reason: QueuedReport['reason']): ModerationGround | undefined =>
  reason === 'inappropriate' ? undefined : reason;

/** What a failed moderation action tells the moderator: handled elsewhere, not allowed, or what failed. */
// Conflicts the backend names, which would otherwise read as "already handled".
const errorCodeLabels = {
  verified_by_university: 'moderation.verifiedByUniversity',
  last_admin: 'roles.lastAdmin',
  role_in_use: 'roles.roleInUse',
  role_built_in: 'roles.roleBuiltIn',
  role_name_taken: 'roles.roleNameTaken',
  university_exists: 'moderation.universityExists',
  domain_taken: 'moderation.domainTaken',
  faculty_in_use: 'moderation.facultyInUse',
  item_exists: 'coinAdmin.itemExists',
  email_disabled: 'campaigns.emailDisabled',
  campaign_not_draft: 'campaigns.notDraft',
  campaign_sent: 'campaigns.alreadySent',
  adults_only: 'meetups.adultsOnly',
  content_not_allowed: 'apiState.contentNotAllowed',
} as const;

export function moderationErrorMessage(error: unknown, action: string, t: TFunction) {
  const code = apiErrorCode(error);
  if (code && Object.hasOwn(errorCodeLabels, code)) {
    return t(errorCodeLabels[code as keyof typeof errorCodeLabels]);
  }
  const status = error instanceof Error && 'status' in error ? error.status : undefined;
  if (status === 404 || status === 409) return t('moderation.alreadyHandled');
  if (status === 403) return t('moderation.noPermission');
  return t('moderation.actionFailed', { action });
}

// In the order the moderator picks from.
export const moderationGroundLabels = {
  spam: 'moderation.groundSpam',
  harassment: 'moderation.groundHarassment',
  hate_speech: 'moderation.groundHateSpeech',
  sexual_content: 'moderation.groundSexualContent',
  csae: 'moderation.groundCsae',
  illegal_content: 'moderation.groundIllegalContent',
  impersonation: 'moderation.groundImpersonation',
  intellectual_property: 'moderation.groundIntellectualProperty',
  other: 'moderation.groundOther',
} as const satisfies Record<ModerationGround, string>;

// Why a student ID photo is declined, in the order the moderator picks from.
export const verificationDeclineReasonLabels = {
  unreadable: 'moderation.verificationUnreadable',
  not_student_id: 'moderation.verificationNotStudentId',
  expired_document: 'moderation.verificationExpired',
  name_mismatch: 'moderation.verificationNameMismatch',
  other: 'moderation.groundOther',
} as const satisfies Record<VerificationDeclineReason, string>;

/** The ground of a logged removal or ban; null for other actions and grounds this version lacks. */
export const moderationGroundLabel = (reason: string | null) =>
  reason && Object.hasOwn(moderationGroundLabels, reason)
    ? moderationGroundLabels[reason as ModerationGround]
    : null;

// Keys are the backend's report target types; an unknown type falls back to moderation.targetOther.
const reportTargetLabels = {
  post: 'moderation.targetPost',
  comment: 'moderation.targetComment',
  user: 'moderation.targetUser',
  candidate: 'moderation.targetCandidate',
  file: 'moderation.targetFile',
  course: 'moderation.targetCourse',
  course_comment: 'moderation.targetCourseComment',
  message: 'moderation.targetMessage',
  professor_review: 'moderation.targetProfessorReview',
  dorm_review: 'moderation.targetDormReview',
  group: 'moderation.targetGroup',
  meetup: 'moderation.targetMeetup',
} as const;

// The report targets the moderation API can remove; users are banned instead.
const removableTargets: readonly string[] = [
  'post',
  'comment',
  'file',
  'course',
  'course_comment',
  'professor_review',
  'message',
  'dorm_review',
  'meetup',
] satisfies readonly RemovableTarget[];

export function isRemovableTarget(type: string): type is RemovableTarget {
  return removableTargets.includes(type);
}

export function reportReasonLabel(reason: QueuedReport['reason']) {
  return reportReasonLabels[reason];
}

export function reportTargetLabel(targetType: string) {
  return Object.hasOwn(reportTargetLabels, targetType)
    ? reportTargetLabels[targetType as keyof typeof reportTargetLabels]
    : 'moderation.targetOther';
}

function snapshotText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/**
 * The reported content as it looked, from the snapshot the backend kept; its shape depends on
 * the target, and ids such as postId or universityId are left out.
 */
export function snapshotPreview(snapshot: QueuedReport['snapshot']) {
  const username = snapshotText(snapshot.username);
  const name = [
    snapshotText(snapshot.firstName),
    snapshotText(snapshot.lastName),
    username && `@${username}`,
  ]
    .filter(Boolean)
    .join(' ');
  const body = [
    // a chat message keeps its body as `text`
    snapshot.text,
    snapshot.content,
    snapshot.body,
    snapshot.description,
    snapshot.intent,
    snapshot.bio,
    snapshot.songUrl,
    snapshot.place,
  ]
    .map(snapshotText)
    .filter(Boolean)
    .join('\n\n');
  const tags = Array.isArray(snapshot.interests)
    ? snapshot.interests.map(snapshotText).filter((tag) => tag !== undefined)
    : [];
  return {
    heading:
      snapshotText(snapshot.title) ??
      snapshotText(snapshot.name) ??
      // a meetup's
      snapshotText(snapshot.goal) ??
      (name || undefined),
    body: body || undefined,
    tags,
    // a chat message keeps only how many photos it had, not the photos
    photos: typeof snapshot.attachments === 'number' ? snapshot.attachments : 0,
  };
}

export function snapshotHasPreview(preview: ReturnType<typeof snapshotPreview>) {
  return Boolean(preview.heading || preview.body || preview.tags.length > 0 || preview.photos > 0);
}

/** Who to open in the app when a moderator needs to see the reported student. */
export function reportProfileId(report: QueuedReport) {
  return report.targetType === 'user' ? report.targetId : report.targetAuthorId;
}

// Keys are the backend's action types; an unknown type falls back to moderation.actionOther.
const moderationActionLabels = {
  review_report: 'moderation.actionReviewReport',
  dismiss_report: 'moderation.actionDismissReport',
  remove_post: 'moderation.actionRemovePost',
  remove_comment: 'moderation.actionRemoveComment',
  remove_file: 'moderation.actionRemoveFile',
  remove_course: 'moderation.actionRemoveCourse',
  remove_course_comment: 'moderation.actionRemoveCourseComment',
  remove_professor_review: 'moderation.actionRemoveProfessorReview',
  remove_message: 'moderation.actionRemoveMessage',
  remove_dorm_review: 'moderation.actionRemoveDormReview',
  remove_meetup: 'moderation.actionRemoveMeetup',
  reset_username: 'moderation.actionResetUsername',
  ban: 'moderation.actionBan',
  unban: 'moderation.actionUnban',
  grant_moderator: 'moderation.actionGrantModerator',
  revoke_moderator: 'moderation.actionRevokeModerator',
  approve_verification: 'moderation.actionApproveVerification',
  decline_verification: 'moderation.actionDeclineVerification',
  revoke_verification: 'moderation.actionRevokeVerification',
} as const;

export function moderationActionLabel(type: string) {
  return Object.hasOwn(moderationActionLabels, type)
    ? moderationActionLabels[type as keyof typeof moderationActionLabels]
    : 'moderation.actionOther';
}

export const MODERATION_NOTE_MAX_LENGTH = 500;

// How a university's students log in, in the order the admin picks from.
export const UNIVERSITY_AUTH_METHODS = [
  { value: 'OTP', labelKey: 'moderation.authOtp' },
  { value: 'USOS', labelKey: 'moderation.authUsos' },
  { value: 'DOCUMENT', labelKey: 'moderation.authDocument' },
] as const;
