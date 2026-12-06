import { useTranslation } from 'react-i18next';
import { UIButton, UIText } from '@/ui/components';
import { AuthPage } from './AuthPage';

type FinishLoginPageProps = {
  error?: string;
};

export function FinishLoginPage({ error }: FinishLoginPageProps) {
  const { t } = useTranslation();
  return (
    <>
      <AuthPage
        topText={error ? t('auth.signInError') : 'Finishing sign-in'}
        bottomText={error || 'Please wait while we finish your USOS sign-in.'}
      >
        {error ? (
          <UIButton navigateTo="/login" aria-label={t('auth.backToUniversities')} className="">
            <UIText className="text-ink">{t('auth.backToUniversities')}</UIText>
          </UIButton>
        ) : null}
      </AuthPage>
    </>
  );
}
