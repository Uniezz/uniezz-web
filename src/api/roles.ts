import type { RoleBody, RoleMemberInput, RoleUpdateInput } from '@/@types';
import { api } from './client';

export async function getRoles(cursor?: string) {
  const { data } = await api.GET('/auth/roles', { params: { query: { cursor } } });
  return data!;
}

export async function getPermissions() {
  const { data } = await api.GET('/auth/permissions');
  return data!;
}

export async function createRole(body: RoleBody) {
  const { data } = await api.POST('/auth/roles', { body });
  return data!;
}

export async function updateRole({ id, body }: RoleUpdateInput) {
  const { data } = await api.PATCH('/auth/roles/{id}', { params: { path: { id } }, body });
  return data!;
}

export async function deleteRole(id: string) {
  await api.DELETE('/auth/roles/{id}', { params: { path: { id } } });
}

export async function getRoleMembers(id: string, cursor?: string) {
  const { data } = await api.GET('/auth/roles/{id}/members', {
    params: { path: { id }, query: { cursor } },
  });
  return data!;
}

export async function assignRole({ roleId, userId }: RoleMemberInput) {
  await api.PUT('/auth/roles/{id}/members/{userId}', { params: { path: { id: roleId, userId } } });
}

export async function unassignRole({ roleId, userId }: RoleMemberInput) {
  await api.DELETE('/auth/roles/{id}/members/{userId}', {
    params: { path: { id: roleId, userId } },
  });
}
