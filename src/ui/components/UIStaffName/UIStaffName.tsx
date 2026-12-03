import type { ReactNode } from 'react';

import { cn } from '../../cn';
import { UIStaffBadge, type UIStaffBadgeProps } from '../UIStaffBadge';

export type UIStaffNameProps = {
  /** The name; the row's className sets its text style. */
  children: ReactNode;
  /** The student's staff roles; without one this is just the name. */
  roles: string[] | null | undefined;
  badgeSize?: UIStaffBadgeProps['size'];
  className?: string;
};

/** A student's name on one line with their staff badge after it: a long name ends in an ellipsis, the badge stays whole. */
export const UIStaffName = ({ children, roles, badgeSize = 'sm', className }: UIStaffNameProps) => (
  <span className={cn('flex min-w-0 items-center gap-1', className)}>
    <span className="min-w-0 truncate">{children}</span>
    <UIStaffBadge roles={roles} size={badgeSize} />
  </span>
);
