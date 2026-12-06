import { useTranslation } from 'react-i18next';
import { useMyInviteCode } from '@/hooks';
import { UIButton, UIPanel, UIQueryError } from '@/ui/components';
import { shareInviteLink } from '@/utils';

/** The student's invitation code, shared as an https link that opens the app or this site. */
export function InviteCard() {
  const { t } = useTranslation();
  const { data: invite, isPending, isError, refetch } = useMyInviteCode();

  if (isPending) return <p role="status">{t('apiState.loading')}</p>;
  if (isError) return <UIQueryError retry={() => void refetch()} />;

  return (
    <UIPanel className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-detail text-secondary">{t('rewards.inviteCode')}</p>
        <p className="font-mono text-section font-semibold tracking-widest">{invite.code}</p>
      </div>
      <UIButton bg="secondary" size="sm" onClick={() => void shareInviteLink(t, invite.code)}>
        {t('rewards.inviteFriends')}
      </UIButton>
    </UIPanel>
  );
}
