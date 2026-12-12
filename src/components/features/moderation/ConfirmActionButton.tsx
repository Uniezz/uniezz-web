import type { ParseKeys } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConfirmActionButtonProps, ModerationGround } from '@/@types';
import { UIButton, UIField, UIModal, UIModalContent, UISelect, UITooltip } from '@/ui/components';
import { cn } from '@/ui/cn';
import {
  moderationErrorMessage,
  moderationGroundLabels,
  toast,
  MODERATION_NOTE_MAX_LENGTH,
} from '@/utils';

/** A destructive moderation action that asks for confirmation first. */
export function ConfirmActionButton<G extends string = ModerationGround>(
  props: ConfirmActionButtonProps<G>,
) {
  const {
    label,
    description,
    success,
    disabled,
    children,
    icon: Icon,
    danger,
    inline,
    subject,
  } = props;
  const defaultGround = props.askGround ? (props.defaultGround ?? '') : '';
  const grounds: Record<string, ParseKeys> =
    (props.askGround && props.grounds) || moderationGroundLabels;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [reason, setReason] = useState<G | ''>(defaultGround);
  const [note, setNote] = useState('');
  // UIButton's plain look, in red for destructive actions
  const tone = danger ? 'text-destructive enabled:hover:text-destructive/80' : undefined;

  function close() {
    setOpen(false);
    setReason(defaultGround);
    setNote('');
  }

  async function confirm() {
    setIsPending(true);
    try {
      if (!props.askGround) await props.onConfirm();
      else if (reason) await props.onConfirm({ reason, note: note.trim() || undefined });
      close();
      toast.success(success);
    } catch (error) {
      toast.error(moderationErrorMessage(error, label, t));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      {Icon && inline ? (
        <UIButton
          size="pill"
          bg="plain"
          aria-label={label}
          className={cn('min-h-0 gap-1 border-0 p-0', tone)}
          disabled={disabled}
          onClick={() => setOpen(true)}
        >
          <Icon className="size-3.5" aria-hidden="true" />
          {label}
        </UIButton>
      ) : Icon ? (
        <UITooltip content={label}>
          <UIButton
            size="icon"
            bg="plain"
            aria-label={label}
            className={tone}
            disabled={disabled}
            onClick={() => setOpen(true)}
          >
            <Icon className="size-5" aria-hidden="true" />
          </UIButton>
        </UITooltip>
      ) : (
        <UIButton
          size="sm"
          bg="secondary"
          aria-label={typeof children === 'string' ? children : label}
          disabled={disabled}
          onClick={() => setOpen(true)}
        >
          {children ?? label}
        </UIButton>
      )}
      <UIModal
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        labels={{ close: t('app.cancel'), dismiss: t('app.cancel') }}
      >
        <UIModalContent
          ariaLabel={label}
          dismissible={!isPending}
          className="w-[min(440px,calc(100vw-32px))] space-y-4 p-6"
        >
          <h2 className="pr-8 text-section font-semibold">{label}</h2>
          {subject && <div className="text-body">{subject}</div>}
          <p className="text-body text-muted-foreground">{description}</p>
          {props.askGround && (
            <fieldset disabled={isPending} className="space-y-4">
              <UIField label={t('moderation.ground')}>
                <UISelect
                  label={t('moderation.ground')}
                  className="app-control"
                  value={reason}
                  onChange={(value) => setReason(value as G)}
                  options={[
                    { value: '', label: t('moderation.selectGround') },
                    ...Object.entries(grounds).map(([value, groundLabel]) => ({
                      value,
                      label: t(groundLabel),
                    })),
                  ]}
                />
              </UIField>
              <UIField
                label={t('moderation.note')}
                hint={props.noteHint ?? t('moderation.noteHint')}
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
          <div className="flex justify-end gap-3 pt-2">
            <UIButton
              bg="secondary"
              aria-label={t('app.cancel')}
              disabled={isPending}
              onClick={close}
            >
              {t('app.cancel')}
            </UIButton>
            <UIButton
              bg={danger ? 'danger' : 'primary'}
              aria-label={label}
              disabled={isPending || (props.askGround && !reason)}
              onClick={() => void confirm()}
            >
              {label}
            </UIButton>
          </div>
        </UIModalContent>
      </UIModal>
    </>
  );
}
