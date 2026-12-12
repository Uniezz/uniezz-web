import type { ParseKeys } from 'i18next';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ChallengeFormSchema } from './rewards';
import type { components, operations } from './schema';

export type QueuedReport = components['schemas']['QueuedReport'];
export type Moderator = components['schemas']['Moderator'];

/** The ground of a removal or ban, named in the statement of reasons the student is emailed. */
export type ModerationGround = operations['removePost']['parameters']['query']['reason'];
export type ModerationDecision = { reason: ModerationGround; note?: string };

export type ReportItemProps = { report: QueuedReport };

export type BanButtonProps = {
  /** Pre-selects the ban reason, e.g. from the report that led to it. */
  defaultGround?: ModerationGround;
  /** Shows only the ban or unban icon, with the label as its accessible name and tooltip. */
  iconOnly?: boolean;
  /** Shows the icon and label as a text link, like the profile's report and block links. */
  inline?: boolean;
  userId: string;
};

export type ConfirmActionButtonProps<G extends string = ModerationGround> = {
  label: string;
  description: string;
  success: string;
  disabled?: boolean;
  children?: ReactNode;
  /** Shows only this icon; the label becomes the accessible name and tooltip. */
  icon?: LucideIcon;
  /** Shows the icon in red, for actions that take something away. */
  danger?: boolean;
  /** With `icon`, shows the icon and label as a text link instead of an icon button. */
  inline?: boolean;
  /** Who or what the action affects, shown under the title so the moderator confirms the right one. */
  subject?: ReactNode;
} & (
  | {
      /** Asks for the ground and an optional note, which the student is emailed. */
      askGround: true;
      /** Reasons to pick from with their label keys; moderationGroundLabels when left out. */
      grounds?: Record<G, ParseKeys>;
      /** Says how the student learns the decision; moderation.noteHint (by email) when left out. */
      noteHint?: string;
      /** Pre-selects the reason, e.g. from the report. */
      defaultGround?: G;
      /** Resolves on success; a rejection shows the generic error toast and keeps the dialog open. */
      onConfirm: (decision: { reason: G; note?: string }) => Promise<void>;
    }
  | { askGround?: false; onConfirm: () => Promise<void> }
);

export type ChallengeFormDialogProps = {
  open: boolean;
  /** Left out to create a new challenge. */
  challenge?: components['schemas']['Challenge'];
  onClose: () => void;
};

export type ChallengeFormProps = {
  id: string;
  challenge?: components['schemas']['Challenge'];
  onSubmit: (values: ChallengeFormSchema) => void;
  onDirtyChange?: (dirty: boolean) => void;
};

export type ModerationStudentProps = { userId: string };

export type RevokeVerificationButtonProps = { userId: string };

export type ReviewQueue = 'reports' | 'verifications' | 'images' | 'dormPhotos' | 'faq';

export type QueuedVerification = components['schemas']['QueuedVerification'];
export type VerificationDeclineReason = NonNullable<
  components['schemas']['DecideVerificationInputBody']['reason']
>;
export type DecideVerificationInput = {
  id: string;
} & components['schemas']['DecideVerificationInputBody'];

export type GrantModeratorButtonProps = { userId: string; icon?: LucideIcon; inline?: boolean };

export type ReportDecision = components['schemas']['UpdateReportInputBody']['status'];
export type ReportDecisionInput = { id: string; status: ReportDecision };

/** Report targets with a removal endpoint; students and discovery cards are banned instead. */
export type RemovableTarget =
  | 'post'
  | 'comment'
  | 'file'
  | 'course'
  | 'course_comment'
  | 'professor_review'
  | 'message'
  | 'dorm_review';
export type RemoveContentInput = { type: RemovableTarget; id: string } & ModerationDecision;
export type BanUserInput = { id: string } & ModerationDecision;

/** Anything carrying staff roles, such as the signed-in profile while it loads. */
export type WithRoles = { roles: string[] | null } | undefined;
