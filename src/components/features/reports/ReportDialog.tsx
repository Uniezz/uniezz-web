import { captureAnalytics, toast, REPORT_REASONS, reportErrorKey } from '@/utils';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { components } from '@/@types/schema';
import { useCreateReport } from '@/hooks';
import { reportSchema, type ReportSchema } from '@/schemas';
import { UIButton, UIDialog, UIField, UISelect } from '@/ui/components';

export type ReportTargetType = components['schemas']['CreateReportInputBody']['targetType'];

export function ReportDialog({
  open,
  onClose,
  title,
  targetType,
  targetId,
  onSent,
}: {
  open: boolean;
  onClose: VoidFunction;
  title: string;
  targetType: ReportTargetType;
  targetId: string;
  /** Runs after the report is sent, such as refetching the deck. */
  onSent?: () => void;
}) {
  const { t } = useTranslation();
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const { mutateAsync: createReport, isPending, reset: resetMutation } = useCreateReport();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ReportSchema>({
    resolver: zodResolver(reportSchema),
    // the mobile app's sheet starts on Spam
    defaultValues: { details: '', reason: undefined },
    mode: 'onBlur',
  });
  const details = useWatch({ control, name: 'details' }) ?? '';

  function close() {
    onClose();
    reset();
    resetMutation();
  }

  // On a phone, as the mobile app's form sheet: closing with edits asks to discard them first.
  function requestClose() {
    close();
  }

  function discard() {
    setIsDiscardOpen(false);
    close();
  }

  async function submitReport({ reason, details }: ReportSchema) {
    try {
      await createReport({ targetType, targetId, reason, details: details || undefined });
      close();
      toast.success(t('report.sent'));
      onSent?.();
    } catch (error) {
      toast.error(t(reportErrorKey(error)));
    }
  }

  const onSubmit = handleSubmit(submitReport, () =>
    captureAnalytics('report_form_validation_failed'),
  );

  return (
    <>
      <UIDialog
        open={open}
        onOpenChange={requestClose}
        dismissible={!isPending}
        title={title}
        description={t('report.description')}
        className=""
      >
        <form className="space-y-4" onSubmit={onSubmit}>
          {
            <fieldset disabled={isPending} className="space-y-4">
              <UIField
                label={t('report.reason')}
                error={errors.reason ? t('app.required') : undefined}
              >
                <Controller
                  name="reason"
                  control={control}
                  render={({ field }) => (
                    <UISelect
                      label={t('report.reason')}
                      className="app-control"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      options={[
                        { value: '', label: t('report.selectReason') },
                        ...REPORT_REASONS.map(({ value, label: reasonLabel }) => ({
                          value,
                          label: t(reasonLabel),
                        })),
                      ]}
                    />
                  )}
                />
              </UIField>
              <UIField
                label={t('report.details')}
                error={errors.details && t('report.detailsError')}
                maxLength={1000}
                count={details.length}
              >
                <textarea
                  className="app-control h-28 resize-none"
                  {...register('details')}
                  maxLength={1000}
                  aria-invalid={Boolean(errors.details)}
                />
              </UIField>
            </fieldset>
          }
          {
            <div className="flex justify-end gap-3">
              <UIButton bg="secondary" disabled={isPending} onClick={close}>
                {t('postComposer.cancel')}
              </UIButton>
              <UIButton type="submit" disabled={isPending}>
                {t('report.submit')}
              </UIButton>
            </div>
          }
        </form>
      </UIDialog>
      <UIDialog
        open={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}

        title={t('app.unsavedChangesTitle')}
        description={t('app.discardChangesDescription')}
      >
        <div className="flex justify-end gap-3">
          <UIButton bg="secondary" onClick={() => setIsDiscardOpen(false)}>
            {t('postComposer.cancel')}
          </UIButton>
          <UIButton bg="danger" onClick={discard}>
            {t('app.discardChanges')}
          </UIButton>
        </div>
      </UIDialog>
    </>
  );
}
