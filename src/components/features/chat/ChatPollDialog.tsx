import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import { useId } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSendMessage } from '@/hooks';
import { pollSchema, type PollSchema } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter, UIField, UISwitch } from '@/ui/components';
import { MAX_POLL_OPTIONS, POLL_DEFAULT_VALUES } from '@/utils';

/** A new poll: a question, 2 to 10 options, and whether several may be picked or votes are hidden. */
export function ChatPollDialog({
  conversationId,
  open,
  onOpenChange,
  onSend,
}: {
  conversationId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs as the poll goes out, as a sent message does. */
  onSend?: () => void;
}) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutate: send } = useSendMessage();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PollSchema>({
    resolver: zodResolver(pollSchema),
    defaultValues: POLL_DEFAULT_VALUES,
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'options' });
  const errorText = (message?: string) => (message ? t(message as 'app.required') : undefined);

  function close(next: boolean) {
    onOpenChange(next);
    if (!next) reset();
  }

  // the poll shows at once as sending; a failed send says so in a toast, as a text message does
  function submit(poll: PollSchema) {
    onSend?.();
    send({ conversationId, poll, clientId: crypto.randomUUID() });
    close(false);
  }

  return (
    <UIDialog
      open={open}
      onOpenChange={close}
      placement="right"
      className=""
      title={t('chat.newPoll')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={() => close(false)}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId}>
            {t('app.send')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(submit)}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-4"
      >
        <UIField label={t('chat.pollQuestion')} error={errorText(errors.question?.message)}>
          <input
            autoComplete="off"
            className="app-control"
            maxLength={300}
            {...register('question')}
          />
        </UIField>
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-2">
            <UIField
              label={t('chat.pollOption', { number: index + 1 })}
              error={errorText(errors.options?.[index]?.text?.message)}
              className="min-w-0 flex-1"
            >
              <input
                autoComplete="off"
                className="app-control"
                maxLength={100}
                {...register(`options.${index}.text`)}
              />
            </UIField>
            {fields.length > 2 && (
              <UIButton
                size="icon"
                bg="transparent"
                aria-label={t('chat.removePollOption')}
                onClick={() => remove(index)}
                className="mt-6 shrink-0 text-secondary enabled:hover:text-white"
              >
                <X size={18} aria-hidden="true" />
              </UIButton>
            )}
          </div>
        ))}
        {fields.length < MAX_POLL_OPTIONS && (
          <UIButton
            bg="secondary"
            size="sm"
            leftIcon={Plus}
            onClick={() => append({ text: '' })}
            className="self-start"
          >
            {t('chat.addPollOption')}
          </UIButton>
        )}
        <Controller
          control={control}
          name="multipleChoice"
          render={({ field }) => (
            <UISwitch
              checked={field.value}
              onCheckedChange={field.onChange}
              label={t('chat.pollMultipleChoice')}
              className="w-full flex-row-reverse justify-between"
            />
          )}
        />
        <Controller
          control={control}
          name="anonymous"
          render={({ field }) => (
            <UISwitch
              checked={field.value}
              onCheckedChange={field.onChange}
              label={t('chat.pollAnonymous')}
              className="w-full flex-row-reverse justify-between"
            />
          )}
        />
      </form>
    </UIDialog>
  );
}
