import type { ReactNode } from 'react';
import type { WithRoles } from '@/@types';

import { cn } from '../../cn';
import { UIStaffBadge, type UIStaffBadgeProps } from '../UIStaffBadge';

export type UIStaffNameProps = {
  /** The name; the row's className sets its text style. */
  children: ReactNode;
  /** The student, for their staff role; without one this is just the name. */
  staff: WithRoles;
  badgeSize?: UIStaffBadgeProps['size'];
  className?: string;
};

/** A student's name on one line with their staff badge after it: a long name ends in an ellipsis, the badge stays whole. */
export const UIStaffName = ({ children, staff, badgeSize = 'sm', className }: UIStaffNameProps) => (
  <span className={cn('flex min-w-0 items-center gap-1', className)}>
    <span className="min-w-0 truncate">{children}</span>
    <UIStaffBadge staff={staff} size={badgeSize} />
  </span>
);
