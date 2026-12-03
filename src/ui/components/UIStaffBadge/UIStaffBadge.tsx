import type { VariantProps } from 'class-variance-authority';
import { useTranslation } from 'react-i18next';

import { staffRoleKey } from '@/utils/roles';
import { cn } from '../../cn';
import { staffBadgeLogoStyles, staffBadgeStyles } from './variants';

export type UIStaffBadgeProps = VariantProps<typeof staffBadgeStyles> & {
  /** The student's staff roles; nothing shows without one. */
  roles: string[] | null | undefined;
  className?: string;
};

/** The uniezz logo and the student's role, such as "Moderator", beside the name of someone from the team. */
export const UIStaffBadge = ({ roles, size = 'md', className }: UIStaffBadgeProps) => {
  const { t } = useTranslation();
  if (!roles?.length) return null;
  return (
    <span className={cn(staffBadgeStyles({ size }), className)}>
      <img src="/app/staff-logo.png" alt="" className={staffBadgeLogoStyles({ size })} />
      {t(staffRoleKey(roles))}
    </span>
  );
};
