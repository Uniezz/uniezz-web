import { ApiRequestError } from '@/api';
import { captureAnalytics, toast } from '@/utils';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { components } from '@/@types/schema';
import { useCreateReport, usePhoneViewport } from '@/hooks';
import { reportSchema, type ReportSchema } from '@/schemas';
import { UIButton, UIDialog, UIField, UISelect } from '@/ui/components';
import { ReportPhoneFields } from './ReportPhoneFields';

const reasons = [
  { value: 'spam', label: 'report.spam' },
  { value: 'harassment', label: 'report.harassment' },
  { value: 'inappropriate', label: 'report.inappropriate' },
  { value: 'hate_speech', label: 'report.hateSpeech' },
  { value: 'other', label: 'report.other' },
] as const;

export type ReportTargetType = components['schemas']['CreateReportInputBody']['targetType'];

/** The message for a failed report: a repeat report, too many reports, or any other error. */
function reportErrorKey(error: unknown) {
  const status = error instanceof ApiRequestError ? error.status : undefined;
  if (status === 409) return 'report.duplicate';
  if (status === 429) return 'report.rateLimit';
  return 'apiState.error';
}

export function ReportDialog({
  open,
  onClose,
  title,
  targetType,
  targetId,
  placement,
  onSent,
}: {
  open: boolean;
  onClose: VoidFunction;
  title: string;
  targetType: ReportTargetType;
  targetId: string;
  /** `bottom`: the mobile app's ReportSheet on a phone. */
  placement?: 'center' | 'bottom';
  /** Runs after the report is sent, such as refetching the deck. */
  onSent?: () => void;
}) {
  const { t } = useTranslation();
  const isPhone = usePhoneViewport();
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const { mutateAsync: createReport, isPending, reset: resetMutation } = useCreateReport();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<ReportSchema>({
    resolver: zodResolver(reportSchema),
    // the mobile app's sheet starts on Spam
    defaultValues: { details: '', reason: isPhone ? 'spam' : undefined },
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
    if (isPhone && isDirty) setIsDiscardOpen(true);
    else close();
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
        placement={placement ?? (isPhone ? 'bottom' : 'center')}
        open={open}
        onOpenChange={requestClose}
        dismissible={!isPending}
        title={title}
        description={t('report.description')}
        className="max-lg:rounded-t-feature max-lg:px-4 max-lg:[&>p]:mt-3 max-lg:[&>p]:mb-3.5 max-lg:[&>p]:text-detail"
      >
        <form className="space-y-4" onSubmit={onSubmit}>
          {isPhone ? (
            <ReportPhoneFields
              control={control}
              register={register}
              errors={errors}
              isPending={isPending}
            />
          ) : (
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
                        ...reasons.map(({ value, label: reasonLabel }) => ({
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
          )}
          {!isPhone && (
            <div className="flex justify-end gap-3">
              <UIButton bg="secondary" disabled={isPending} onClick={close}>
                {t('postComposer.cancel')}
              </UIButton>
              <UIButton type="submit" disabled={isPending}>
                {t('report.submit')}
              </UIButton>
            </div>
          )}
        </form>
      </UIDialog>
      <UIDialog
        open={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}
        placement="bottom"
        title={t('app.unsavedChangesTitle')}
        description={t('app.discardChangesDescription')}
      >
        <div className="flex justify-end gap-3 max-lg:flex-col-reverse">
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
