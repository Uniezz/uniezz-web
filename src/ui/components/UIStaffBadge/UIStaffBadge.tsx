import type { VariantProps } from 'class-variance-authority';
import { useTranslation } from 'react-i18next';

import type { WithRoles } from '@/@types';
import { staffRoleLabel } from '@/utils/roles';
import { cn } from '../../cn';
import { staffBadgeLogoStyles, staffBadgeStyles } from './variants';

export type UIStaffBadgeProps = VariantProps<typeof staffBadgeStyles> & {
  /** The student, for their staff role; nothing shows without one. */
  staff: WithRoles;
  className?: string;
};

/** The uniezz logo and the student's role, such as "Moderator", beside the name of someone from the team. */
export const UIStaffBadge = ({ staff, size = 'md', className }: UIStaffBadgeProps) => {
  const { t } = useTranslation();
  const role = staffRoleLabel(staff, t);
  if (!role) return null;
  return (
    <span className={cn(staffBadgeStyles({ size }), className)}>
      <img src="/app/staff-logo.png" alt="" className={staffBadgeLogoStyles({ size })} />
      {role}
    </span>
  );
};
