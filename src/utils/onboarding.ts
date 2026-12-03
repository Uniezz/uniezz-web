import { canRedeemInvite } from './referral';

/** First sign-in onboarding, in the app's order. */
const ONBOARDING_STEPS = [
  'photo',
  'details',
  'programmes',
  // optional, as in the app: a friend's code, for someone who didn't sign up through their link
  'invite',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** The API takes an invite code only in an account's first 7 days; an older account skips that step. */
export const onboardingSteps = (createdAt: string, now = Date.now()): readonly OnboardingStep[] =>
  canRedeemInvite(createdAt, now)
    ? ONBOARDING_STEPS
    : ONBOARDING_STEPS.filter((key) => key !== 'invite');
