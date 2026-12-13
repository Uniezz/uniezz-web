import type { TFunction } from 'i18next';
import type { StaffPermission, WithRoles } from '@/@types';

/** Anyone whose staff role carries a permission gets the web panel; custom roles show no built-in key in `roles`. */
export function isStaff(profile: WithRoles) {
  return Boolean(profile?.permissions?.length);
}

/** Whether the profile's role allows it; admins carry every permission. */
export function can(profile: WithRoles, permission: StaffPermission) {
  return Boolean(profile?.permissions?.includes(permission));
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

// In the order the backend lists them; keys are its permission values.
export const permissionLabels = {
  reports: 'roles.permissionReports',
  bans: 'roles.permissionBans',
  verifications: 'roles.permissionVerifications',
  housing: 'roles.permissionHousing',
  images: 'roles.permissionImages',
  faq: 'roles.permissionFaq',
  courses: 'roles.permissionCourses',
  rewards: 'roles.permissionRewards',
  universities: 'roles.permissionUniversities',
  audit: 'roles.permissionAudit',
  roles: 'roles.permissionRoles',
} as const satisfies Record<StaffPermission, string>;

/** A permission's label key; null for one this version of the web does not know yet. */
export const permissionLabel = (permission: string) =>
  Object.hasOwn(permissionLabels, permission)
    ? permissionLabels[permission as StaffPermission]
    : null;
