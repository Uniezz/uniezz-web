import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { StaffRole } from '@/@types';
import { useDeleteRole, useRoles } from '@/hooks';
import { UIButton, UIEmpty, UIQueryError, UITable, UITooltip } from '@/ui/components';
import { cn } from '@/ui/cn';
import { permissionLabel } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';
import { RoleFormDialog } from './RoleFormDialog';
import { RoleMembers } from './RoleMembers';

/** Staff roles on the left; the chosen role's members and the search to add them on the right. */
export function RoleAdmin() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useRoles();
  const { mutateAsync: deleteRole } = useDeleteRole();
  const roles = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // `null`: the dialog creates a new role.
  const [editing, setEditing] = useState<StaffRole | null | undefined>(undefined);
  const selected = roles.find(({ id }) => id === selectedId) ?? roles[0];
  const permissionsText = (role: StaffRole) =>
    (role.permissions ?? [])
      .map((permission) => {
        const label = permissionLabel(permission);
        return label ? t(label) : permission;
      })
      .join(', ') || t('roles.noPermissions');

  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
      <section className="flex min-h-0 min-w-0 flex-col gap-4">
        <div className="flex shrink-0 items-center justify-between gap-4">
          <h2 className="text-section font-semibold">{t('roles.title')}</h2>
          <UIButton size="sm" bg="secondary" onClick={() => setEditing(null)}>
            <Plus className="size-4" aria-hidden="true" />
            {t('roles.newRole')}
          </UIButton>
        </div>
        {isError && roles.length === 0 ? (
          <UIQueryError retry={() => void refetch()} />
        ) : (
          <UITable
            data={roles}
            getRowId={(role) => role.id}
            loading={isPending || isFetchingNextPage}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
            }}
            emptyState={
              <UIEmpty>
                <p>{t('roles.noRoles')}</p>
              </UIEmpty>
            }
            className="max-h-none min-h-0 flex-1 rounded-card"
            columns={[
              {
                key: 'name',
                header: t('roles.nameColumn'),
                cell: (role) => (
                  <button
                    type="button"
                    onClick={() => setSelectedId(role.id)}
                    aria-pressed={role.id === selected?.id}
                    className={cn(
                      'block w-full min-w-0 text-left',
                      role.id === selected?.id ? 'text-white' : 'text-secondary hover:text-white',
                    )}
                    data-ph-capture-attribute-label="Open role members"
                  >
                    <span className="block truncate font-medium">{role.name}</span>
                    <span className="block truncate text-detail text-secondary">
                      {permissionsText(role)}
                    </span>
                  </button>
                ),
              },
              {
                key: 'members',
                header: t('roles.membersColumn'),
                width: '96px',
                cell: (role) => (
                  <span className="text-detail text-secondary">{role.memberCount}</span>
                ),
              },
              {
                key: 'actions',
                header: '',
                width: '112px',
                align: 'right',
                cell: (role) => (
                  <div className="flex justify-end">
                    {/* The admin role always has every permission and cannot be changed. */}
                    <UITooltip content={t('roles.editRole')}>
                      <UIButton
                        size="icon"
                        bg="plain"
                        aria-label={t('roles.editRole')}
                        disabled={role.key === 'admin'}
                        onClick={() => setEditing(role)}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </UIButton>
                    </UITooltip>
                    <ConfirmActionButton
                      label={t('roles.deleteRole')}
                      description={t('roles.deleteRoleDescription')}
                      success={t('roles.roleDeleted')}
                      subject={role.name}
                      disabled={role.builtIn}
                      onConfirm={() => deleteRole(role.id)}
                      icon={Trash2}
                      danger
                    />
                  </div>
                ),
              },
            ]}
          />
        )}
      </section>
      <section className="flex min-h-0 min-w-0 flex-col gap-4">
        {selected && <RoleMembers key={selected.id} role={selected} />}
      </section>
      <RoleFormDialog
        open={editing !== undefined}
        role={editing ?? undefined}
        onClose={() => setEditing(undefined)}
      />
    </div>
  );
}
