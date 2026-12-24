import type { components } from './schema';

export type StaffRole = components['schemas']['StaffRole'];
export type RoleMember = components['schemas']['RoleMember'];

/** What a staff role lets its holders do; the backend checks each endpoint against one of these. */
export type StaffPermission =
  | 'reports'
  | 'bans'
  | 'verifications'
  | 'housing'
  | 'images'
  | 'faq'
  | 'courses'
  | 'rewards'
  | 'campaigns'
  | 'meetups'
  | 'universities'
  | 'audit'
  | 'roles';

export type RoleBody = { name: string; permissions: string[] };
export type RoleUpdateInput = { id: string; body: RoleBody };
export type RoleMemberInput = { roleId: string; userId: string };

export type RoleFormDialogProps = {
  open: boolean;
  /** Left out to create a new role. */
  role?: StaffRole;
  onClose: () => void;
};
export type RoleMembersProps = { role: StaffRole };
export type RoleMemberSearchProps = { role: StaffRole };
export type AssignRoleButtonProps = { role: StaffRole; userId: string };
