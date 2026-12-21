import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ShopItemFormInput, ShopItemFormProps, ShopItemFormSchema } from '@/@types';
import { SHOP_FRAMES, shopItemFormValues, shopItemSchema } from '@/schemas';
import { UIField, UISelect, UISwitch } from '@/ui/components';

/** A shop item's fields; what it is can be picked only once, the price and dates change later. */
export function ShopItemForm({ id, item, onSubmit, onDirtyChange }: ShopItemFormProps) {
  const { t } = useTranslation();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ShopItemFormInput, unknown, ShopItemFormSchema>({
    resolver: zodResolver(shopItemSchema),
    defaultValues: shopItemFormValues(item),
  });
  const kind = useWatch({ control, name: 'kind' });
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  return (
    <form
      id={id}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      {!item && (
        <>
          <UIField label={t('coinAdmin.kind')}>
            <Controller
              control={control}
              name="kind"
              render={({ field }) => (
                <UISelect
                  label={t('coinAdmin.kind')}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    setValue('value', value === 'frame' ? SHOP_FRAMES[0] : '');
                  }}
                  options={[
                    { value: 'badge', label: t('coinAdmin.kindBadge') },
                    { value: 'frame', label: t('coinAdmin.kindFrame') },
                  ]}
                />
              )}
            />
          </UIField>
          {kind === 'frame' ? (
            <UIField label={t('coinAdmin.frame')}>
              <Controller
                control={control}
                name="value"
                render={({ field }) => (
                  <UISelect
                    label={t('coinAdmin.frame')}
                    value={field.value}
                    onChange={field.onChange}
                    options={SHOP_FRAMES.map((frame) => ({ value: frame, label: frame }))}
                  />
                )}
              />
            </UIField>
          ) : (
            <UIField
              label={t('coinAdmin.emoji')}
              error={errors.value ? t('app.required') : undefined}
            >
              <input className="app-control" placeholder="🐸" {...register('value')} />
            </UIField>
          )}
        </>
      )}
      <UIField
        label={t('coinAdmin.price')}
        error={errors.price ? t('moderation.challengeNumberError') : undefined}
      >
        <input type="number" min={0} max={10_000} className="app-control" {...register('price')} />
      </UIField>
      <Controller
        control={control}
        name="onSale"
        render={({ field }) => (
          <UISwitch
            label={t('coinAdmin.onSale')}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
      <div className="grid grid-cols-2 gap-4">
        <UIField label={t('moderation.challengeStartsAt')}>
          <input
            type="datetime-local"
            className="app-control scheme-dark"
            {...register('startsAt')}
          />
        </UIField>
        <UIField
          label={t('moderation.challengeEndsAt')}
          error={errors.endsAt ? t('moderation.challengeEndsAtError') : undefined}
        >
          <input
            type="datetime-local"
            className="app-control scheme-dark"
            {...register('endsAt')}
          />
        </UIField>
      </div>
    </form>
  );
}
