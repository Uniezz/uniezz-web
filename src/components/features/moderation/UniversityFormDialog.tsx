import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { UniversityFormDialogProps, UniversityFormSchema } from '@/@types/auth';
import { useCreateUniversity, useReplaceUniversity } from '@/hooks';
import { universityBody } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';
import { UniversityForm } from './UniversityForm';

/** Adds a university students can log in to, or edits one. */
export function UniversityFormDialog({ open, university, onClose }: UniversityFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutateAsync: createUniversity, isPending: isCreating } = useCreateUniversity();
  const { mutateAsync: replaceUniversity, isPending: isReplacing } = useReplaceUniversity();
  const isPending = isCreating || isReplacing;
  // With unsaved edits only Cancel closes it, so Esc or a stray click outside loses nothing.
  const [isDirty, setIsDirty] = useState(false);
  function close() {
    setIsDirty(false);
    onClose();
  }

  async function submit(values: UniversityFormSchema) {
    try {
      const body = universityBody(values);
      if (university) await replaceUniversity({ id: university.id, body });
      else await createUniversity({ ...body, id: values.id });
      toast.success(t('moderation.universitySaved'));
      close();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.saveUniversity'), t));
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
      title={t(university ? 'moderation.editUniversity' : 'moderation.newUniversity')}
      description={t('moderation.universityFormDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={close} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('moderation.saveUniversity')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <UniversityForm
        id={formId}
        university={university}
        onSubmit={(values) => void submit(values)}
        onDirtyChange={setIsDirty}
      />
    </UIDialog>
  );
}
