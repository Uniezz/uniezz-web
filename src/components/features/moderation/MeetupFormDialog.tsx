import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { MeetupFormDialogProps, MeetupFormSchema } from '@/@types';
import { useCreateOfficialMeetup } from '@/hooks';
import { meetupBody } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';
import { MeetupForm } from './MeetupForm';

/** Puts an official plan on the app's map. */
export function MeetupFormDialog({ open, onClose }: MeetupFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutateAsync: createMeetup, isPending } = useCreateOfficialMeetup();
  // One key per opening, so retrying a lost answer does not add a second plan.
  const [key, setKey] = useState(() => crypto.randomUUID());
  // With unsaved edits only Cancel closes it, so Esc or a stray click outside loses nothing.
  const [isDirty, setIsDirty] = useState(false);
  function close() {
    setIsDirty(false);
    setKey(crypto.randomUUID());
    onClose();
  }

  async function submit(values: MeetupFormSchema) {
    try {
      await createMeetup({ body: meetupBody(values), key });
      toast.success(t('meetups.created'));
      close();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('meetups.create'), t));
    }
  }

  return (
    <UIDialog
      placement="right"
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
      dismissible={!isPending && !isDirty}
      title={t('meetups.new')}
      description={t('meetups.formDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={close} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('meetups.create')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <MeetupForm
        id={formId}
        onSubmit={(values) => void submit(values)}
        onDirtyChange={setIsDirty}
      />
    </UIDialog>
  );
}
