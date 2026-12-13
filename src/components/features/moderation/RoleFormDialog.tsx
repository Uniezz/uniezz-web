import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RoleFormDialogProps } from '@/@types';
import { useCreateRole, usePermissions, useUpdateRole } from '@/hooks';
import { UIButton, UICheckbox, UIDialog, UIDialogFooter, UIField } from '@/ui/components';
import { moderationErrorMessage, permissionLabel, toast } from '@/utils';

const ROLE_NAME_MAX_LENGTH = 40;

/** Creates a staff role or changes one's name and permissions; holders get the change on their next request. */
export function RoleFormDialog({ open, role, onClose }: RoleFormDialogProps) {
  const { t } = useTranslation();
  const { data: permissionList } = usePermissions();
  const { mutateAsync: createRole, isPending: isCreating } = useCreateRole();
  const { mutateAsync: updateRole, isPending: isUpdating } = useUpdateRole();
  const isPending = isCreating || isUpdating;
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);
  // Starts from the role's values each time the dialog opens.
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const openKey = open ? (role?.id ?? 'new') : null;
  if (openKey !== openedFor) {
    setOpenedFor(openKey);
    setName(role?.name ?? '');
    setPermissions(role?.permissions ?? []);
  }

  async function submit() {
    try {
      const body = { name: name.trim(), permissions };
      if (role) await updateRole({ id: role.id, body });
      else await createRole(body);
      toast.success(t('roles.roleSaved'));
      onClose();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('roles.saveRole'), t));
    }
  }

  return (
    <UIDialog
      placement="right"
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      dismissible={!isPending}
      title={t(role ? 'roles.editRole' : 'roles.newRole')}
      description={t('roles.formDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={onClose} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton disabled={isPending || !name.trim()} onClick={() => void submit()}>
            {t('roles.saveRole')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <fieldset disabled={isPending} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <UIField
          label={t('roles.name')}
          maxLength={ROLE_NAME_MAX_LENGTH}
          count={name.trim().length}
        >
          <input
            className="app-control"
            value={name}
            maxLength={ROLE_NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
          />
        </UIField>
        <div role="group" aria-label={t('roles.permissions')} className="flex flex-col gap-3">
          <p className="text-label font-medium">{t('roles.permissions')}</p>
          {(permissionList?.items ?? []).map(({ permission, description }) => {
            const label = permissionLabel(permission);
            return (
              <UICheckbox
                key={permission}
                label={label ? t(label) : description}
                checked={permissions.includes(permission)}
                onCheckedChange={(checked) =>
                  setPermissions((current) =>
                    checked
                      ? [...current, permission]
                      : current.filter((item) => item !== permission),
                  )
                }
              />
            );
          })}
        </div>
      </fieldset>
    </UIDialog>
  );
}
