import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSendMessage } from '@/hooks';
import { eventSchema, type EventSchema } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter, UIField } from '@/ui/components';
import { EVENT_DEFAULT_VALUES } from '@/utils';

/** A new group event: a title, when it starts, and where. */
export function ChatEventDialog({
  conversationId,
  open,
  onOpenChange,
  onSend,
}: {
  conversationId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs as the event goes out, as a sent message does. */
  onSend?: () => void;
}) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutate: send } = useSendMessage();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventSchema>({
    resolver: zodResolver(eventSchema),
    defaultValues: EVENT_DEFAULT_VALUES,
  });
  const errorText = (message?: string) => (message ? t(message as 'app.required') : undefined);

  function close(next: boolean) {
    onOpenChange(next);
    if (!next) reset();
  }

  // the event shows at once as sending; a failed send says so in a toast, as a text message does
  function submit({ title, startsAt, place }: EventSchema) {
    onSend?.();
    send({
      conversationId,
      // datetime-local is the student's local time
      event: { title, startsAt: new Date(startsAt).toISOString(), place: place || undefined },
      clientId: crypto.randomUUID(),
    });
    close(false);
  }

  return (
    <UIDialog
      open={open}
      onOpenChange={close}
      placement="right"
      sheet
      className="max-lg:pb-0"
      title={t('chat.newEvent')}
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
      <form id={formId} onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
        <UIField label={t('chat.eventTitle')} error={errorText(errors.title?.message)}>
          <input
            autoComplete="off"
            className="app-control"
            maxLength={100}
            {...register('title')}
          />
        </UIField>
        <UIField label={t('postComposer.date')} error={errorText(errors.startsAt?.message)}>
          <input type="datetime-local" className="app-control" {...register('startsAt')} />
        </UIField>
        <UIField label={t('chat.eventPlace')} error={errorText(errors.place?.message)}>
          <input
            autoComplete="off"
            className="app-control"
            maxLength={100}
            {...register('place')}
          />
        </UIField>
      </form>
    </UIDialog>
  );
}
