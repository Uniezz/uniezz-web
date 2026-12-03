import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConfirmActionButtonProps, ModerationGround } from '@/@types';
import { UIButton, UIDialog, UIField, UISelect } from '@/ui/components';
import { cn } from '@/ui/cn';
import { moderationGroundLabels, toast, MODERATION_NOTE_MAX_LENGTH } from '@/utils';

/** A destructive moderation action that asks for confirmation first. */
export function ConfirmActionButton(props: ConfirmActionButtonProps) {
  const { label, description, success, disabled, children, icon: Icon, danger, inline } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [reason, setReason] = useState<ModerationGround | ''>('');
  const [note, setNote] = useState('');

  function close() {
    setOpen(false);
    setReason('');
    setNote('');
  }

  async function confirm() {
    setIsPending(true);
    try {
      if (!props.askGround) await props.onConfirm();
      else if (reason) await props.onConfirm({ reason, note: note.trim() || undefined });
      close();
      toast.success(success);
    } catch {
      toast.error(t('apiState.error'));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      {Icon && inline ? (
        <UIButton
          size="pill"
          bg="transparent"
          className={cn(
            'min-h-0 gap-1 border-0 p-0 enabled:hover:bg-transparent',
            danger
              ? 'text-danger/70 enabled:hover:text-danger'
              : 'text-secondary enabled:hover:text-white',
          )}
          disabled={disabled}
          onClick={() => setOpen(true)}
        >
          <Icon className="size-3.5" aria-hidden="true" />
          {label}
        </UIButton>
      ) : Icon ? (
        <UIButton
          size="icon"
          bg="plain"
          className={danger ? 'text-danger/70 enabled:hover:text-danger' : undefined}
          aria-label={label}
          title={label}
          disabled={disabled}
          onClick={() => setOpen(true)}
        >
          <Icon className="size-5" aria-hidden="true" />
        </UIButton>
      ) : (
        <UIButton size="sm" bg="secondary" disabled={disabled} onClick={() => setOpen(true)}>
          {children ?? label}
        </UIButton>
      )}
      <UIDialog
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        dismissible={!isPending}
        title={label}
        description={description}
      >
        {props.askGround && (
          <fieldset disabled={isPending} className="mb-4 space-y-4">
            <UIField label={t('moderation.ground')}>
              <UISelect
                label={t('moderation.ground')}
                className="app-control"
                value={reason}
                onChange={(value) => setReason(value as ModerationGround)}
                options={[
                  { value: '', label: t('moderation.selectGround') },
                  ...Object.entries(moderationGroundLabels).map(([value, groundLabel]) => ({
                    value,
                    label: t(groundLabel),
                  })),
                ]}
              />
            </UIField>
            <UIField
              label={t('moderation.note')}
              hint={t('moderation.noteHint')}
              maxLength={MODERATION_NOTE_MAX_LENGTH}
              count={note.length}
            >
              <textarea
                className="app-control h-24 resize-none"
                value={note}
                maxLength={MODERATION_NOTE_MAX_LENGTH}
                onChange={(event) => setNote(event.target.value)}
              />
            </UIField>
          </fieldset>
        )}
        <div className="flex justify-end gap-3">
          <UIButton bg="secondary" disabled={isPending} onClick={close}>
            {t('app.cancel')}
          </UIButton>
          <UIButton
            bg="danger"
            disabled={isPending || (props.askGround && !reason)}
            onClick={() => void confirm()}
          >
            {label}
          </UIButton>
        </div>
      </UIDialog>
    </>
  );
}
