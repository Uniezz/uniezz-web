import type { TFunction } from 'i18next';
import type { WithRoles } from '@/@types';

/** Moderators and admins see the moderation tools. */
export function isStaff(profile: WithRoles) {
  return Boolean(profile?.roles?.some((role) => role === 'moderator' || role === 'admin'));
}

export function isAdmin(profile: WithRoles) {
  return Boolean(profile?.roles?.includes('admin'));
}

/** UIStaffBadge's label: the highest role first; a role the app does not know yet reads as the team. */
export const staffRoleKey = (roles: string[]) =>
  roles.includes('admin')
    ? 'common.roleAdmin'
    : roles.includes('moderator')
      ? 'common.roleModerator'
      : 'common.staff';

/** A name as a screen reader says it where a label replaces the text: with the staff role after it. */
export const staffLabel = (name: string, roles: string[] | null | undefined, t: TFunction) =>
  roles?.length ? `${name}, ${t(staffRoleKey(roles))}` : name;
