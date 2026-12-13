import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  assignRole,
  createRole,
  deleteRole,
  getPermissions,
  getRoleMembers,
  getRoles,
  unassignRole,
  updateRole,
} from '@/api';
import i18n from '@/i18n';

export function useRoles() {
  return useInfiniteQuery({
    queryKey: ['roles'],
    queryFn: ({ pageParam }) => getRoles(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Mutations invalidate it, so 5 minutes is fresh enough.
    staleTime: 5 * 60_000,
  });
}

// Permissions come with the backend's code, so they only change on a deploy.
export function usePermissions() {
  return useQuery({
    queryKey: ['permissions'],
    queryFn: getPermissions,
    staleTime: 60 * 60_000,
  });
}

export function useRoleMembers(roleId: string) {
  return useInfiniteQuery({
    queryKey: ['roles', roleId, 'members'],
    queryFn: ({ pageParam }) => getRoleMembers(roleId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 5 * 60_000,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'role_create', progress: () => i18n.t('progress.roleSave') },
    mutationFn: createRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
}

// Holders get the new permissions on their next request, the signed-in admin included.
export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'role_update', progress: () => i18n.t('progress.roleSave') },
    mutationFn: updateRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['roles'] });
      void queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'role_delete', progress: () => i18n.t('progress.roleDelete') },
    mutationFn: deleteRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
}

// A student holds one role, so assigning moves them out of their old role's members too.
export function useAssignRole() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'role_assign', progress: () => i18n.t('progress.roleAssign') },
    mutationFn: assignRole,
    onSuccess: (_, { userId }) => {
      void queryClient.invalidateQueries({ queryKey: ['roles'] });
      void queryClient.invalidateQueries({ queryKey: ['profiles', userId] });
      void queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
    },
  });
}

export function useUnassignRole() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { analyticsAction: 'role_unassign', progress: () => i18n.t('progress.roleUnassign') },
    mutationFn: unassignRole,
    onSuccess: (_, { userId }) => {
      void queryClient.invalidateQueries({ queryKey: ['roles'] });
      void queryClient.invalidateQueries({ queryKey: ['profiles', userId] });
      void queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
    },
  });
}
