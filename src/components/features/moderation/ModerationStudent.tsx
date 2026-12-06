import { useTranslation } from 'react-i18next';
import type { ModerationStudentProps } from '@/@types';
import { usePublicProfile } from '@/hooks';
import { UIAvatar } from '@/ui/components';
import { authorName } from '@/utils';

/** The student a moderation action affects: avatar and name, so the moderator acts on the right one. */
export function ModerationStudent({ userId }: ModerationStudentProps) {
  const { t } = useTranslation();
  const { data: profile } = usePublicProfile(userId);
  return (
    <span className="flex min-w-0 items-center gap-2">
      <UIAvatar
        size="xs"
        imgSrc={profile?.avatarUrl ?? '/app/avatar.png'}
        alt=""
        className="shrink-0"
      />
      <span className="truncate text-white">
        {(profile && authorName(profile)) || t('apiState.student')}
      </span>
    </span>
  );
}
