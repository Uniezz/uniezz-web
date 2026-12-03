import type { TFunction } from 'i18next';
import { captureAnalytics } from '@/utils/analytics';
import { toast } from '@/utils/mutationProgress';
import { SITE_ORIGIN } from '@/utils/site';

const INVITE_CODE_KEY = 'uniezz:invite-code';
const INVITE_CODE_PATTERN = /^[A-Z0-9]{7}$/;

export function saveInviteCode(value: string): void {
  const code = value.trim().toUpperCase();
  if (!INVITE_CODE_PATTERN.test(code)) return;

  try {
    sessionStorage.setItem(INVITE_CODE_KEY, code);
  } catch {
    // Login can continue without referral attribution when browser storage is unavailable.
  }
}

export function getInviteCode(): string | undefined {
  try {
    const code = sessionStorage.getItem(INVITE_CODE_KEY);
    if (!code || !INVITE_CODE_PATTERN.test(code)) return undefined;
    return code;
  } catch {
    return undefined;
  }
}

export function clearInviteCode(): void {
  try {
    sessionStorage.removeItem(INVITE_CODE_KEY);
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

// An https link opens the app where it's installed (associated domains, verified app links) and this site elsewhere.
export function inviteUrl(code: string): string {
  return `${SITE_ORIGIN}/invite/${encodeURIComponent(code)}`;
}

/** Shares the invite https link, or copies it when the browser has no share sheet. */
export async function shareInviteLink(t: TFunction, code: string): Promise<void> {
  const url = inviteUrl(code);
  if (navigator.share) {
    try {
      await navigator.share({ text: t('rewards.invitePitch'), url });
      captureAnalytics('invite_shared');
    } catch {
      // Closing the share sheet rejects too; nothing to report.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    captureAnalytics('invite_link_copied');
    toast.success(t('rewards.inviteLinkCopied'));
  } catch {
    toast.error(t('apiState.error'));
  }
}

export async function copyInviteCode(t: TFunction, code: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(code);
    toast.success(t('chat.textCopied'));
  } catch {
    toast.error(t('apiState.error'));
  }
}

const INVITE_REDEEM_DAYS = 7;

/** The API accepts an invite code only during an account's first 7 days. */
export function canRedeemInvite(createdAt: string, now = Date.now()): boolean {
  return now - Date.parse(createdAt) < INVITE_REDEEM_DAYS * 24 * 60 * 60_000;
}

export const INVITE_CODE_LENGTH = 7;

export const INVITE_ERROR_KEYS = {
  invalid_referral_code: 'rewards.redeemInvalid',
  referral_already_set: 'rewards.redeemAlreadySet',
  referral_window_closed: 'rewards.redeemWindowClosed',
} as const;
