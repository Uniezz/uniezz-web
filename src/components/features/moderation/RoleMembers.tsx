import { UserMinus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { RoleMembersProps } from '@/@types';
import { useRoleMembers, useUnassignRole } from '@/hooks';
import { UIEmpty, UIQueryError, UITable } from '@/ui/components';
import { authorName, dateFormatter } from '@/utils';
import { ConfirmActionButton } from './ConfirmActionButton';
import { RoleMemberSearch } from './RoleMemberSearch';

/** Who holds the role, with the all-students search to give it to more people below. */
export function RoleMembers({ role }: RoleMembersProps) {
  const { t, i18n } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useRoleMembers(role.id);
  const { mutateAsync: unassign } = useUnassignRole();
  const members = data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const formatDate = dateFormatter(i18n.resolvedLanguage, { dateStyle: 'medium' });

  return (
    <>
      <h2 className="shrink-0 truncate text-section font-semibold">{role.name}</h2>
      {isError && members.length === 0 ? (
        <UIQueryError retry={() => void refetch()} />
      ) : (
        <UITable
          data={members}
          getRowId={(member) => member.userId}
          loading={isPending || isFetchingNextPage}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
          }}
          emptyState={
            <UIEmpty>
              <p>{t('roles.noMembers')}</p>
            </UIEmpty>
          }
          className="max-h-none min-h-0 flex-1 rounded-card"
          columns={[
            {
              key: 'name',
              header: t('roles.memberColumn'),
              cell: (member) => (
                <span className="block truncate">
                  {authorName(member) || t('apiState.student')}
                </span>
              ),
            },
            {
              key: 'assignedAt',
              header: t('roles.assignedColumn'),
              width: '140px',
              cell: (member) => (
                <span className="text-detail text-secondary">
                  {formatDate.format(new Date(member.assignedAt))}
                </span>
              ),
            },
            {
              key: 'remove',
              header: '',
              width: '64px',
              align: 'right',
              cell: (member) => (
                <ConfirmActionButton
                  label={t('roles.removeMember')}
                  description={t('roles.removeMemberDescription')}
                  success={t('roles.memberRemoved')}
                  onConfirm={() => unassign({ roleId: role.id, userId: member.userId })}
                  subject={authorName(member) || t('apiState.student')}
                  icon={UserMinus}
                  danger
                />
              ),
            },
          ]}
        />
      )}
      <h3 className="shrink-0 text-body font-semibold">{t('roles.addMember')}</h3>
      <RoleMemberSearch role={role} />
    </>
  );
}
