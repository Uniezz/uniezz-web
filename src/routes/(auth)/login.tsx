import { captureAnalytics, getInviteCode, startUniversityLogin } from '@/utils';
import { AuthPage } from '@/components';
import { myProfileQueryOptions, useSignInUniversities } from '@/hooks';
import { UIButton, UIRow, UIText } from '@/ui/components';
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/(auth)/login')({
  // Already signed in: on to moderation, whose guard sends a student to the landing.
  beforeLoad: async ({ context }) => {
    const signedIn = await context.queryClient
      .ensureQueryData({ ...myProfileQueryOptions(), retry: false })
      .then(
        () => true,
        () => false,
      );
    if (signedIn) throw redirect({ to: '/moderation', replace: true });
  },
  component: LoginPage,
});

function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string>();
  const { data, isPending, isError, refetch } = useSignInUniversities();
  const universities = data ?? [];
  const selectedUniversity = universities.find(({ id }) => id === selectedId) ?? universities[0];

  const handleContinue = () => {
    if (!selectedUniversity) return;
    const referralCode = getInviteCode();
    captureAnalytics('sign_in_started', {
      method: selectedUniversity.authMethod,
      university: selectedUniversity.id,
    });

    if (selectedUniversity.authMethod === 'USOS') {
      captureAnalytics('sign_in_redirected', { method: 'USOS' });
      startUniversityLogin(selectedUniversity.id, referralCode);
      return;
    }

    navigate({ to: '/otp', search: { university: selectedUniversity.id } });
  };

  const handleRetry = () => void refetch();

  return (
    <AuthPage topText={t('auth.login.title')} bottomText={t('auth.login.subtitle')}>
      {/* the desktop box; on a phone only its content shows */}
      <div className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5">
        {isPending ? (
          <UIText color="gray">{t('auth.loadingUniversities')}</UIText>
        ) : isError ? (
          <UIButton bg="secondary" onClick={handleRetry}>
            {t('auth.universitiesLoadError')}
          </UIButton>
        ) : universities.length === 0 ? (
          <UIText color="gray">{t('auth.noUniversities')}</UIText>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              {universities.map(({ id, name }) => (
                <UIRow
                  key={id}
                  onClick={() => setSelectedId(id)}
                  selected={id === selectedUniversity?.id}
                  iconText={id.toUpperCase().slice(0, 3)}
                  iconSrc={`/universities/${id}.png`}
                  topText={id.toUpperCase()}
                  fullName={name}
                />
              ))}
            </div>
            {/* Phone: the mobile app's inset row picker, scrolling on its own above the pinned button. */}
          </>
        )}
      </div>
      <UIButton
        className="w-full"
        bg="gradient"
        leftIcon={ArrowRight}
        onClick={handleContinue}
        disabled={!selectedUniversity || isError}
      >
        <UIText weight="semibold" className="text-ink">
          {t('auth.login.continueWith', {
            provider:
              selectedUniversity?.authMethod === 'OTP'
                ? t('auth.emailCode')
                : (selectedUniversity?.authMethod ?? t('auth.university')),
          })}
        </UIText>
      </UIButton>
      {/* the mobile app's note under the button */}
    </AuthPage>
  );
}
