import assert from 'node:assert/strict';
import { test } from 'node:test';
import { can, isStaff, staffRoleKey } from './roles';

test('staff is anyone with a permission, custom roles included; can checks one', () => {
  assert.equal(isStaff(undefined), false);
  assert.equal(isStaff({ roles: null, permissions: null }), false);
  assert.equal(isStaff({ roles: ['moderator'], permissions: [] }), false);
  assert.equal(isStaff({ roles: [], permissions: ['housing'] }), true);
  assert.equal(can({ roles: [], permissions: ['housing'] }, 'housing'), true);
  assert.equal(can({ roles: ['moderator'], permissions: ['reports'] }, 'roles'), false);
  assert.equal(can(undefined, 'reports'), false);
});

test('staffRoleKey takes the highest role and reads an unknown one as the team', () => {
  assert.equal(staffRoleKey(['moderator', 'admin']), 'common.roleAdmin');
  assert.equal(staffRoleKey(['moderator']), 'common.roleModerator');
  assert.equal(staffRoleKey(['support']), 'common.staff');
});
