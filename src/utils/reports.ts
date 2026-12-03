import { ApiRequestError } from '@/api/errors';

/** Report reasons with their labels, in the order the report forms list them. */
export const REPORT_REASONS = [
  { value: 'spam', label: 'report.spam' },
  { value: 'harassment', label: 'report.harassment' },
  { value: 'inappropriate', label: 'report.inappropriate' },
  { value: 'hate_speech', label: 'report.hateSpeech' },
  { value: 'other', label: 'report.other' },
] as const;

/** The message for a failed report: a repeat report, too many reports, or any other error. */
export function reportErrorKey(error: unknown) {
  const status = error instanceof ApiRequestError ? error.status : undefined;
  if (status === 409) return 'report.duplicate';
  if (status === 429) return 'report.rateLimit';
  return 'apiState.error';
}
