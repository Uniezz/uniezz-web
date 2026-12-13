import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TFunction } from 'i18next';
import { can, isStaff, staffRoleLabel } from './roles';

test('staff is anyone with a permission, custom roles included; can checks one', () => {
  assert.equal(isStaff(undefined), false);
  assert.equal(isStaff({ roles: null, permissions: null }), false);
  assert.equal(isStaff({ roles: ['moderator'], permissions: [] }), false);
  assert.equal(isStaff({ roles: [], permissions: ['housing'] }), true);
  assert.equal(can({ roles: [], permissions: ['housing'] }, 'housing'), true);
  assert.equal(can({ roles: ['moderator'], permissions: ['reports'] }, 'roles'), false);
  assert.equal(can(undefined, 'reports'), false);
});

test('staffRoleLabel translates built-in roles and shows a custom role by its name', () => {
  const t = ((key: string) => key) as unknown as TFunction;
  assert.equal(
    staffRoleLabel({ roles: ['moderator', 'admin'], roleName: 'Admin' }, t),
    'common.roleAdmin',
  );
  assert.equal(staffRoleLabel({ roles: ['moderator'] }, t), 'common.roleModerator');
  assert.equal(staffRoleLabel({ roles: [], roleName: 'FAQ editor' }, t), 'FAQ editor');
  assert.equal(staffRoleLabel({ roles: ['support'], roleName: null }, t), 'common.staff');
  assert.equal(staffRoleLabel({ roles: null, roleName: null }, t), null);
});
