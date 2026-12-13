import { UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AssignRoleButtonProps } from '@/@types';
import { useAssignRole } from '@/hooks';
import { ConfirmActionButton } from './ConfirmActionButton';
import { ModerationStudent } from './ModerationStudent';

/** Gives a student the role; a student holds one role, so it replaces the one they had. */
export function AssignRoleButton({ role, userId }: AssignRoleButtonProps) {
  const { t } = useTranslation();
  const { mutateAsync: assign } = useAssignRole();
  return (
    <ConfirmActionButton
      label={t('roles.assign', { role: role.name })}
      description={t('roles.assignDescription')}
      success={t('roles.assigned')}
      onConfirm={() => assign({ roleId: role.id, userId })}
      subject={<ModerationStudent userId={userId} />}
      icon={UserPlus}
    />
  );
}
