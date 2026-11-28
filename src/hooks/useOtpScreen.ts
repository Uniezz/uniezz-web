import { useEffect } from 'react';
import { captureAnalytics, clearChatDrafts, clearInviteCode, getInviteCode } from '@/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { homeAfterSignIn, requestOtpCode, verifyOtpCode } from '@/api';
import { otpDefaultValues, otpSchema, type OtpSchema } from '@/schemas';
import { CELL_COUNT } from '@/utils';
import i18n from '@/i18n';

export const useOtpScreen = (university: string) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutateAsync: requestCode, isPending: isRequesting } = useMutation({
    meta: { analyticsAction: 'otp_request', progress: () => i18n.t('progress.otpRequest') },
    mutationKey: ['auth', 'request-otp'],
    mutationFn: requestOtpCode,
  });
  const { mutateAsync: verifyCode, isPending: isVerifying } = useMutation({
    meta: { analyticsAction: 'otp_verify', progress: () => i18n.t('progress.otpVerify') },
    mutationKey: ['auth', 'verify-otp'],
    mutationFn: verifyOtpCode,
  });
  const isPending = isRequesting || isVerifying;
  const form = useForm<OtpSchema>({
    resolver: zodResolver(otpSchema),
    defaultValues: otpDefaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitted },
  } = form;

  const step = useWatch({ control, name: 'step' });
  const email = useWatch({ control, name: 'email' });
  const code = useWatch({ control, name: 'code' });
  const isEmailStep = step === 'email';

  useEffect(() => {
    captureAnalytics('sign_in_step_viewed', { method: 'OTP', step });
  }, [step]);

  const onEmailChange = (value: string) => {
    setValue('email', value, {
      shouldValidate: isSubmitted && isEmailStep,
    });
  };

  const onCodeChange = (value: string) => {
    // No format validation while typing: Verify stays disabled until all digits are in.
    setValue('code', value.replace(/\D/g, '').slice(0, CELL_COUNT));
    clearErrors('code');
  };

  const onButtonPress = handleSubmit(
    async (data) => {
      if (isPending) return;

      try {
        if (data.step === 'email') {
          await requestCode({ email: data.email, university });
          setValue('step', 'code');
          setValue('code', '');
        } else {
          await verifyCode({
            code: data.code,
            email: data.email,
            university,
            referralCode: getInviteCode(),
          });
          captureAnalytics('sign_in_succeeded', { method: 'OTP' });
          clearInviteCode();
          queryClient.clear();
          clearChatDrafts();
          navigate({ href: await homeAfterSignIn(), replace: true });
        }
      } catch (error) {
        captureAnalytics('sign_in_failed', { method: 'OTP', step: data.step });
        setError(data.step, {
          message: error instanceof Error ? error.message : 'Please try again.',
        });
      }
    },
    () => captureAnalytics('otp_form_validation_failed'),
  );

  const onBackPress = () => {
    captureAnalytics('sign_in_back_clicked', { method: 'OTP', step });
    if (!isEmailStep) {
      clearErrors();
      setValue('step', 'email');
      setValue('code', '');
      return;
    }

    navigate({ to: '/login' });
  };

  const onResendPress = async () => {
    if (isPending) return;
    try {
      await requestCode({ email, university });
      clearErrors('code');
      setValue('code', '');
    } catch (error) {
      setError('code', { message: error instanceof Error ? error.message : 'Please try again.' });
    }
  };

  const topText = isEmailStep ? t('auth.otp.emailTitle') : t('auth.otp.codeTitle');
  const bottomText = isEmailStep
    ? t('auth.otp.emailSubtitle')
    : t('auth.otp.codeSubtitle', { email });
  const buttonText = isEmailStep ? t('auth.otp.send') : t('auth.otp.verify');
  const isButtonDisabled = isPending || (!isEmailStep && code.length !== CELL_COUNT);

  return {
    email,
    onEmailChange,
    emailError: errors.email?.message,
    emailPlaceholder: t('auth.otp.emailPlaceholder'),
    code,
    onCodeChange,
    codeError: errors.code?.message,
    onButtonPress,
    onBackPress,
    onResendPress,
    cellCount: CELL_COUNT,
    topText,
    bottomText,
    buttonText,
    isEmailStep,
    isButtonDisabled,
    isPending,
  };
};
