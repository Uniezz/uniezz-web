import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatMember } from '@/@types';
import { UIAvatar, UIButton } from '@/ui/components';
import { authorName } from '@/utils';

export function GroupMember({
  member,
  isMe,
  canRemove,
  onRemove,
}: {
  member: ChatMember;
  isMe: boolean;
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
    <div role="listitem" className="flex items-center gap-3 py-2">
      <UIAvatar
        imgSrc={student.avatarUrl ?? '/app/avatar.png'}
        alt=""
        className="shrink-0 [&>div]:size-9"
      />
      <p className="min-w-0 flex-1 truncate text-label font-semibold">
        {isMe ? t('chat.you') : name}
      </p>
      {member.role === 'owner' && (
        <span className="shrink-0 rounded-full bg-blue-20 px-2 py-0.5 text-micro font-semibold text-blue">
          {t('chat.owner')}
        </span>
      )}
      {canRemove && (
        <UIButton
          size="square"
          bg="plain"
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
