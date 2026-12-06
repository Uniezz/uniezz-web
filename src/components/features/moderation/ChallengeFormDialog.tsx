import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChallengeFormDialogProps, ChallengeFormSchema } from '@/@types';
import { useCreateChallenge, useUpdateChallenge } from '@/hooks';
import { challengeBody, challengeUpdateBody } from '@/schemas';
import { UIButton, UIDialog, UIDialogFooter } from '@/ui/components';
import { moderationErrorMessage, toast } from '@/utils';
import { ChallengeForm } from './ChallengeForm';

/** Creates a challenge, or edits one. */
export function ChallengeFormDialog({ open, challenge, onClose }: ChallengeFormDialogProps) {
  const { t } = useTranslation();
  const formId = useId();
  const { mutateAsync: createChallenge, isPending: isCreating } = useCreateChallenge();
  const { mutateAsync: updateChallenge, isPending: isUpdating } = useUpdateChallenge();
  const isPending = isCreating || isUpdating;
  const isEditing = Boolean(challenge);
  // With unsaved edits only Cancel closes it, so Esc or a stray click outside loses nothing.
  const [isDirty, setIsDirty] = useState(false);
  function close() {
    setIsDirty(false);
    onClose();
  }

  async function submit(values: ChallengeFormSchema) {
    try {
      if (challenge) {
        await updateChallenge({ id: challenge.id, body: challengeUpdateBody(values, challenge) });
      } else {
        await createChallenge(challengeBody(values));
      }
      toast.success(t('moderation.challengeSaved'));
      close();
    } catch (error) {
      toast.error(moderationErrorMessage(error, t('moderation.saveChallenge'), t));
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
      title={t(isEditing ? 'moderation.editChallenge' : 'moderation.newChallenge')}
      description={t('moderation.challengeDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={close} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('moderation.saveChallenge')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <ChallengeForm
        id={formId}
        challenge={challenge}
        onSubmit={(values) => void submit(values)}
        onDirtyChange={setIsDirty}
      />
    </UIDialog>
  );
}
