import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatMember } from '@/@types';
import { UIAvatar, UIButton, UIUniversityLogo } from '@/ui/components';
import { authorName } from '@/utils';

export function GroupMember({
  member,
  canRemove,
  onRemove,
}: {
  member: ChatMember;
  canRemove: boolean;
  onRemove: (member: { userId: string; name: string }) => void;
}) {
  const { t } = useTranslation();
  const { student } = member;
  const name = student.deleted
    ? t('app.accountDeleted')
    : authorName(student) || t('apiState.student');
  // a deleted account has no id, and nothing to remove
  const handleRemove = () => student.id && onRemove({ userId: student.id, name });
  return (
    <div className="flex items-center gap-3 border-b border-white-5 px-2.5 py-2.75 last:border-b-0">
      <UIAvatar
        imgSrc={student.avatarUrl ?? '/app/avatar.png'}
        alt=""
        className="shrink-0 [&>div]:size-10"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold">{name}</p>
        {student.universityId && (
          <p className="flex min-w-0 items-center gap-1.5 text-detail text-secondary">
            <UIUniversityLogo universityId={student.universityId} size="xs" />
            <span className="truncate">{student.universityId.toUpperCase()}</span>
          </p>
        )}
      </div>
      {member.role === 'owner' && (
        <span className="shrink-0 text-micro font-semibold text-secondary">{t('chat.owner')}</span>
      )}
      {canRemove && (
        <UIButton
          size="square"
          bg="glass"
          aria-label={`${t('app.remove')} ${name}`}
          data-ph-capture-attribute-label="Remove group member"
          onClick={handleRemove}
          className="size-7 rounded-lg"
        >
          <X size={14} aria-hidden="true" />
        </UIButton>
      )}
    </div>
  );
}
