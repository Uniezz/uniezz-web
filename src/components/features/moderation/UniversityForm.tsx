import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import type { UniversityFormInput, UniversityFormProps, UniversityFormSchema } from '@/@types/auth';
import { universityFormValues, universitySchema } from '@/schemas';
import { UIButton, UIChip, UIField } from '@/ui/components';
import { UNIVERSITY_AUTH_METHODS } from '@/utils';

/** The university fields; the dialog mounts it on every opening, so it starts from that university's values. */
export function UniversityForm({ id, university, onSubmit, onDirtyChange }: UniversityFormProps) {
  const { t } = useTranslation();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UniversityFormInput, unknown, UniversityFormSchema>({
    resolver: zodResolver(universitySchema),
    defaultValues: universityFormValues(university),
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'faculties' });
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  return (
    <form
      id={id}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="grid grid-cols-[1fr_8rem] gap-4">
        <UIField
          label={t('moderation.universityId')}
          hint={t('moderation.universityIdHint')}
          error={errors.id ? t('moderation.universityIdError') : undefined}
        >
          {/* the id cannot change: students, courses and chats refer to it */}
          <input
            className="app-control"
            maxLength={32}
            disabled={Boolean(university)}
            {...register('id')}
          />
        </UIField>
        <UIField
          label={t('moderation.universityPosition')}
          error={errors.position ? t('moderation.universityPositionError') : undefined}
        >
          <input type="number" min={0} className="app-control" {...register('position')} />
        </UIField>
      </div>
      <UIField
        label={t('moderation.universityName')}
        error={errors.name ? t('moderation.universityNameError') : undefined}
      >
        <input className="app-control" maxLength={200} {...register('name')} />
      </UIField>
      <UIField label={t('moderation.universityAuthMethod')} labelAs="div">
        <Controller
          control={control}
          name="authMethod"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {UNIVERSITY_AUTH_METHODS.map(({ value, labelKey }) => (
                <UIChip
                  key={value}
                  selected={field.value === value}
                  data-ph-capture-attribute-label="Pick university login method"
                  onClick={() => field.onChange(value)}
                >
                  {t(labelKey)}
                </UIChip>
              ))}
            </div>
          )}
        />
      </UIField>
      <UIField
        label={t('moderation.universityDomains')}
        hint={t('moderation.universityDomainsHint')}
        error={errors.domains ? t('moderation.universityDomainsError') : undefined}
      >
        <textarea className="app-control h-20 resize-none" {...register('domains')} />
      </UIField>
      <UIField
        label={t('moderation.universityRadon')}
        hint={t('moderation.universityRadonHint')}
        error={errors.radonInstitutionId ? t('moderation.universityRadonError') : undefined}
      >
        <input className="app-control" {...register('radonInstitutionId')} />
      </UIField>
      <UIField label={t('moderation.universityFaculties')} labelAs="div">
        <div className="flex flex-col gap-3">
          {fields.map((faculty, index) => {
            const facultyErrors = errors.faculties?.[index];
            return (
              <div key={faculty.id} className="flex flex-col gap-2 rounded-lg bg-white-5 p-3">
                <div className="flex items-center gap-2">
                  <input
                    className="app-control flex-1"
                    maxLength={200}
                    placeholder={t('moderation.facultyName')}
                    aria-label={t('moderation.facultyName')}
                    aria-invalid={Boolean(facultyErrors?.name)}
                    {...register(`faculties.${index}.name`)}
                  />
                  <UIButton
                    size="icon"
                    bg="plain"
                    aria-label={t('moderation.removeFaculty')}
                    onClick={() => remove(index)}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </UIButton>
                </div>
                <input
                  className="app-control"
                  maxLength={200}
                  placeholder={t('moderation.facultyAddress')}
                  aria-label={t('moderation.facultyAddress')}
                  aria-invalid={Boolean(facultyErrors?.address)}
                  {...register(`faculties.${index}.address`)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    inputMode="decimal"
                    className="app-control"
                    placeholder={t('moderation.dormLatitude')}
                    aria-label={t('moderation.dormLatitude')}
                    aria-invalid={Boolean(facultyErrors?.latitude)}
                    {...register(`faculties.${index}.latitude`)}
                  />
                  <input
                    inputMode="decimal"
                    className="app-control"
                    placeholder={t('moderation.dormLongitude')}
                    aria-label={t('moderation.dormLongitude')}
                    aria-invalid={Boolean(facultyErrors?.longitude)}
                    {...register(`faculties.${index}.longitude`)}
                  />
                </div>
                {facultyErrors ? (
                  <p className="text-detail text-danger">{t('moderation.facultyError')}</p>
                ) : null}
              </div>
            );
          })}
          <UIButton
            size="sm"
            bg="secondary"
            leftIcon={Plus}
            className="self-start"
            onClick={() => append({ name: '', address: '', latitude: '', longitude: '' })}
          >
            {t('moderation.addFaculty')}
          </UIButton>
        </div>
      </UIField>
    </form>
  );
}
