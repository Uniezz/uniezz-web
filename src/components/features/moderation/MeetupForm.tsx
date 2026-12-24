import { lazy, Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { MeetupFormInput, MeetupFormProps, MeetupFormSchema } from '@/@types';
import { MEETUP_TEXT_MAX, meetupFormValues, meetupSchema } from '@/schemas';
import { UIField, UISkeleton } from '@/ui/components';

const MeetupPointPicker = lazy(() => import('./MeetupPointPicker'));

/** What, where, when and for how many people an official plan is. */
export function MeetupForm({ id, onSubmit, onDirtyChange }: MeetupFormProps) {
  const { t } = useTranslation();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<MeetupFormInput, unknown, MeetupFormSchema>({
    resolver: zodResolver(meetupSchema),
    defaultValues: meetupFormValues,
  });
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  return (
    <form
      id={id}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      <UIField label={t('meetups.goal')} error={errors.goal ? t('app.required') : undefined}>
        <input className="app-control" maxLength={MEETUP_TEXT_MAX} {...register('goal')} />
      </UIField>
      <UIField
        labelAs="div"
        label={t('meetups.point')}
        hint={t('meetups.pointHint')}
        error={errors.point ? t('meetups.pointError') : undefined}
      >
        <Controller
          control={control}
          name="point"
          render={({ field }) => (
            <Suspense fallback={<UISkeleton className="h-72 w-full" />}>
              <MeetupPointPicker onChange={field.onChange} />
            </Suspense>
          )}
        />
      </UIField>
      <UIField
        label={t('meetups.place')}
        hint={t('meetups.placeHint')}
        error={errors.place ? t('app.required') : undefined}
      >
        <input className="app-control" maxLength={MEETUP_TEXT_MAX} {...register('place')} />
      </UIField>
      <UIField
        label={t('meetups.startsAt')}
        error={errors.startsAt ? t('meetups.startsAtError') : undefined}
      >
        <input
          type="datetime-local"
          className="app-control scheme-dark"
          {...register('startsAt')}
        />
      </UIField>
      <div className="grid grid-cols-2 gap-4">
        <UIField
          label={t('meetups.duration')}
          error={errors.durationMinutes ? t('moderation.challengeNumberError') : undefined}
        >
          <input
            type="number"
            min={15}
            max={720}
            className="app-control"
            {...register('durationMinutes')}
          />
        </UIField>
        <UIField
          label={t('meetups.capacity')}
          hint={t('meetups.capacityHint')}
          error={errors.capacity ? t('moderation.challengeNumberError') : undefined}
        >
          <input
            type="number"
            min={2}
            max={500}
            className="app-control"
            {...register('capacity')}
          />
        </UIField>
      </div>
    </form>
  );
}
