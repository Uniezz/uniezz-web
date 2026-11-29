import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useRenameChatGroup } from '@/hooks';
import { renameGroupSchema, type RenameGroupSchema } from '@/schemas';
import { UIButton, UIDialog, UIInput } from '@/ui/components';
import { apiErrorKey, toast } from '@/utils';

export function RenameGroupDialog({
  conversationId,
  name,
  onClose,
}: {
  conversationId: string;
  name: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { control, handleSubmit } = useForm<RenameGroupSchema>({
    defaultValues: { groupName: name },
    resolver: zodResolver(renameGroupSchema),
    mode: 'onChange',
  });
  const { mutate: rename, isPending } = useRenameChatGroup(conversationId);
  const submit = handleSubmit(({ groupName }) => {
    if (isPending || groupName === name) return;
    rename(groupName, {
      onSuccess: () => {
        toast.success(t('app.saved'));
        onClose();
      },
      onError: (error) => toast.error(t(apiErrorKey(error))),
    });
  });
  return (
    <UIDialog open onOpenChange={onClose} dismissible={!isPending} title={t('chat.editGroup')}>
      <form onSubmit={submit}>
        <Controller
          name="groupName"
          control={control}
          render={({ field, fieldState, formState }) => (
            <>
              <UIInput
                label={t('app.groupName')}
                text={field.value}
                isDisabled={isPending}
                errorText={fieldState.error ? t('app.required') : undefined}
                onBlur={field.onBlur}
                onTextChange={field.onChange}
                maxLength={80}
              />
              <UIButton
                type="submit"
                className="mt-4 w-full"
                disabled={isPending || !formState.isValid || field.value.trim() === name}
              >
                {t('chat.saveName')}
              </UIButton>
            </>
          )}
        />
      </form>
    </UIDialog>
  );
}
