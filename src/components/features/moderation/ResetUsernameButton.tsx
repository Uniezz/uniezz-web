import { UserX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ResetUsernameButtonProps } from '@/@types';
import { useResetUsername } from '@/hooks';
import { ConfirmActionButton } from './ConfirmActionButton';

/** Clears an offensive username without banning the student, who then picks another. */
export function ResetUsernameButton({ userId, username }: ResetUsernameButtonProps) {
  const { t } = useTranslation();
  const { mutateAsync: reset } = useResetUsername();
  return (
    <ConfirmActionButton
      label={t('moderation.resetUsername')}
      description={t('moderation.resetUsernameDescription')}
      success={t('moderation.usernameReset')}
      onConfirm={() => reset(userId)}
      subject={`@${username}`}
      icon={UserX}
      inline
      danger
    />
  );
}
