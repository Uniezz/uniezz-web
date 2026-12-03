import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { ChatSettings } from '@/@types';
import { useMyChatSettings, useUpdateMyChatSettings } from '@/hooks';
import { ProfileFormSheet } from '@/components/features/profile/ProfileFormSheet';
import { UIRowGroup, UISwitch } from '@/ui/components';
import { apiErrorKey, toast, WHO_CAN_MESSAGE } from '@/utils';
import { ChatPickerRow } from './ChatPickerRow';

/** Phone-only: the mobile app's chat settings sheet: who may message the student, and their online status. */
export function ChatSettingsSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const { data: settings } = useMyChatSettings();
  const { mutateAsync: updateSettings, isPending } = useUpdateMyChatSettings();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ChatSettings>({ values: settings });

  const handleSave = handleSubmit(async (values) => {
    try {
      await updateSettings(values);
      toast.success(t('app.saved'));
      onOpenChange(false);
    } catch (error) {
      toast.error(t(apiErrorKey(error)));
    }
  });
  // a closed sheet drops unsaved changes
  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <ProfileFormSheet
      open={open}
      onClose={handleClose}
      title={t('chat.settings')}
      isDirty={isDirty}
      actionLabel={t('apiState.save')}
      isActionDisabled={!isDirty || isPending}
      onAction={() => void handleSave()}
    >
      <div className="mt-3 flex flex-col gap-4">
        <p className="text-detail text-secondary">{t('chat.whoCanMessageHint')}</p>
        <Controller
          control={control}
          name="whoCanMessage"
          render={({ field }) => (
            <UIRowGroup label={t('chat.whoCanMessage')}>
              {WHO_CAN_MESSAGE.map(([value, label]) => (
                <ChatPickerRow
                  key={value}
                  label={`Who can message: ${value}`}
                  selected={field.value === value}
                  onClick={() => field.onChange(value)}
                >
                  <span className="truncate text-base font-semibold">{t(label)}</span>
                </ChatPickerRow>
              ))}
            </UIRowGroup>
          )}
        />
        <Controller
          control={control}
          name="lastSeenVisible"
          render={({ field }) => (
            <div className="flex flex-col gap-1.5">
              <UISwitch
                label={t('chat.showLastSeen')}
                checked={field.value}
                onChange={field.onChange}
              />
              <p className="text-detail text-secondary">{t('chat.showLastSeenHint')}</p>
            </div>
          )}
        />
      </div>
    </ProfileFormSheet>
  );
}
