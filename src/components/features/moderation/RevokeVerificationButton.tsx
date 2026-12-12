import { BadgeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { RevokeVerificationButtonProps } from '@/@types';
import { useRevokeVerification } from '@/hooks';
import { ConfirmActionButton } from './ConfirmActionButton';
import { ModerationStudent } from './ModerationStudent';

/** Takes back a verification approved from a student ID photo; university verifications stay. */
export function RevokeVerificationButton({ userId }: RevokeVerificationButtonProps) {
  const { t } = useTranslation();
  const { mutateAsync: revoke } = useRevokeVerification();
  return (
    <ConfirmActionButton
      label={t('moderation.revokeVerification')}
      description={t('moderation.revokeVerificationDescription')}
      success={t('moderation.verificationRevoked')}
      onConfirm={() => revoke(userId)}
      subject={<ModerationStudent userId={userId} />}
      icon={BadgeX}
      inline
      danger
    />
  );
}
