import { Ban, ShieldOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BanButtonProps } from '@/@types';
import { useBan, useBanUser, useUnbanUser } from '@/hooks';
import { ConfirmActionButton } from './ConfirmActionButton';
import { ModerationStudent } from './ModerationStudent';

/** Ban or unban a student, depending on their current state. */
export function BanButton({ userId, iconOnly, inline, defaultGround }: BanButtonProps) {
  const showIcon = iconOnly || inline;
  const { t } = useTranslation();
  const { data: ban, isPending } = useBan(userId);
  const { mutateAsync: banUser } = useBanUser();
  const { mutateAsync: unbanUser } = useUnbanUser();

  return ban?.bannedAt ? (
    <ConfirmActionButton
      label={t('moderation.unban')}
      description={t('moderation.unbanDescription')}
      success={t('moderation.unbanned')}
      onConfirm={() => unbanUser(userId)}
      subject={<ModerationStudent userId={userId} />}
      icon={showIcon ? ShieldOff : undefined}
      inline={inline}
    />
  ) : (
    <ConfirmActionButton
      label={t('moderation.ban')}
      description={t('moderation.banDescription')}
      success={t('moderation.banned')}
      disabled={isPending}
      askGround
      defaultGround={defaultGround}
      subject={<ModerationStudent userId={userId} />}
      onConfirm={(decision) => banUser({ id: userId, ...decision })}
      icon={showIcon ? Ban : undefined}
      inline={inline}
      danger
    />
  );
}
