import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAdmin, isStaff, staffRoleKey } from './roles';

test('staff covers moderators and admins; admin only admins', () => {
  assert.equal(isStaff(undefined), false);
  assert.equal(isStaff({ roles: null }), false);
  assert.equal(isStaff({ roles: ['moderator'] }), true);
  assert.equal(isStaff({ roles: ['admin'] }), true);
  assert.equal(isAdmin({ roles: ['moderator'] }), false);
  assert.equal(isAdmin({ roles: ['admin'] }), true);
});

test('staffRoleKey takes the highest role and reads an unknown one as the team', () => {
  assert.equal(staffRoleKey(['moderator', 'admin']), 'common.roleAdmin');
  assert.equal(staffRoleKey(['moderator']), 'common.roleModerator');
  assert.equal(staffRoleKey(['support']), 'common.staff');
});
