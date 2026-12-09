import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DormFormDialogProps, DormFormSchema } from '@/@types';
import { useCreateDorm, useReplaceDorm } from '@/hooks';
import { dormBody } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';
import { DormForm } from './DormForm';

/** Adds a dorm to the catalogue, or edits one. */
export function DormFormDialog({ open, dorm, onClose }: DormFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutateAsync: createDorm, isPending: isCreating } = useCreateDorm();
  const { mutateAsync: replaceDorm, isPending: isReplacing } = useReplaceDorm();
  const isPending = isCreating || isReplacing;
  // With unsaved edits only Cancel closes it, so Esc or a stray click outside loses nothing.
  const [isDirty, setIsDirty] = useState(false);
  function close() {
    setIsDirty(false);
    onClose();
  }

  async function submit(values: DormFormSchema) {
    try {
      const body = dormBody(values);
      if (dorm) await replaceDorm({ id: dorm.id, body });
      else await createDorm(body);
      toast.success(t('moderation.dormSaved'));
      close();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.saveDorm'), t));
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
      title={t(dorm ? 'moderation.editDorm' : 'moderation.newDorm')}
      description={t('moderation.dormFormDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={close} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('moderation.saveDorm')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <DormForm
        id={formId}
        dorm={dorm}
        onSubmit={(values) => void submit(values)}
        onDirtyChange={setIsDirty}
      />
    </UIDialog>
  );
}
