import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { DormFormInput, DormFormProps, DormFormSchema } from '@/@types';
import { useUniversitiesWithDocument } from '@/hooks';
import { dormFormValues, dormSchema } from '@/schemas';
import { UIChip, UIField } from '@/ui/components';

/** The dorm fields; the dialog mounts it on every opening, so it starts from that dorm's values. */
export function DormForm({ id, dorm, onSubmit, onDirtyChange }: DormFormProps) {
  const { t } = useTranslation();
  // a dorm can be near a DOCUMENT university too, which the sign-in list leaves out
  const { data: universities = [] } = useUniversitiesWithDocument();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<DormFormInput, unknown, DormFormSchema>({
    resolver: zodResolver(dormSchema),
    defaultValues: dormFormValues(dorm),
  });
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  return (
    <form
      id={id}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      <UIField
        label={t('moderation.dormName')}
        error={errors.name ? t('moderation.dormNameError') : undefined}
      >
        <input className="app-control" maxLength={150} {...register('name')} />
      </UIField>
      <UIField
        label={t('moderation.dormGoogleMapsUrl')}
        hint={t('moderation.dormGoogleMapsUrlHint')}
        error={errors.googleMapsUrl ? t('moderation.dormGoogleMapsUrlError') : undefined}
      >
        <input type="url" className="app-control" {...register('googleMapsUrl')} />
      </UIField>
      <UIField label={t('moderation.dormAddress')}>
        <input className="app-control" maxLength={300} {...register('address')} />
      </UIField>
      <div className="grid grid-cols-2 gap-4">
        <UIField
          label={t('moderation.dormLatitude')}
          error={errors.latitude ? t('moderation.dormLocationError') : undefined}
        >
          <input inputMode="decimal" className="app-control" {...register('latitude')} />
        </UIField>
        <UIField
          label={t('moderation.dormLongitude')}
          error={errors.longitude ? t('moderation.dormLocationError') : undefined}
        >
          <input inputMode="decimal" className="app-control" {...register('longitude')} />
        </UIField>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <UIField
          label={t('moderation.dormPriceMin')}
          error={errors.priceMin ? t('moderation.dormPriceError') : undefined}
        >
          <input type="number" min={0} className="app-control" {...register('priceMin')} />
        </UIField>
        <UIField
          label={t('moderation.dormPriceMax')}
          error={errors.priceMax ? t('moderation.dormPriceError') : undefined}
        >
          <input type="number" min={0} className="app-control" {...register('priceMax')} />
        </UIField>
        <UIField
          label={t('moderation.dormPricesCheckedOn')}
          error={errors.pricesCheckedOn ? t('moderation.dormPricesError') : undefined}
        >
          <input type="date" className="app-control scheme-dark" {...register('pricesCheckedOn')} />
        </UIField>
      </div>
      <UIField label={t('moderation.dormUniversities')} labelAs="div">
        <Controller
          control={control}
          name="universityIds"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {universities.map((university) => {
                const selected = field.value.includes(university.id);
                return (
                  <UIChip
                    key={university.id}
                    selected={selected}
                    data-ph-capture-attribute-label="Toggle dorm university"
                    onClick={() =>
                      field.onChange(
                        selected
                          ? field.value.filter((universityId) => universityId !== university.id)
                          : [...field.value, university.id],
                      )
                    }
                  >
                    {university.name}
                  </UIChip>
                );
              })}
            </div>
          )}
        />
      </UIField>
      <UIField label={t('moderation.dormDescription')}>
        <textarea
          className="app-control h-32 resize-none"
          maxLength={5000}
          {...register('description')}
        />
      </UIField>
    </form>
  );
}
