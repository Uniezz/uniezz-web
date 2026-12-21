import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { CampaignFormInput, CampaignFormProps, CampaignFormSchema } from '@/@types';
import {
  CAMPAIGN_OTHER_LANGUAGES,
  CAMPAIGN_TEXT_MAX,
  CAMPAIGN_TITLE_MAX,
  campaignFormValues,
  campaignSchema,
} from '@/schemas';
import { UICheckbox, UIField } from '@/ui/components';
import { CampaignAudienceField } from './CampaignAudienceField';
import { CampaignImageField } from './CampaignImageField';

/** Channels, texts by language, picture, link and audience of a campaign. */
export function CampaignForm({ id, campaign, onSubmit, onDirtyChange }: CampaignFormProps) {
  const { t, i18n } = useTranslation();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CampaignFormInput, unknown, CampaignFormSchema>({
    resolver: zodResolver(campaignSchema),
    defaultValues: campaignFormValues(campaign),
  });
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);
  const languageNames = new Intl.DisplayNames(i18n.resolvedLanguage, { type: 'language' });

  const textFields = (language: 'pl' | (typeof CAMPAIGN_OTHER_LANGUAGES)[number]) => (
    <div key={language} className="flex flex-col gap-4">
      <UIField
        label={t('campaigns.textTitle', { language: languageNames.of(language) ?? language })}
        error={errors.texts?.[language] ? t('campaigns.textError') : undefined}
      >
        <input
          className="app-control"
          maxLength={CAMPAIGN_TITLE_MAX}
          {...register(`texts.${language}.title`)}
        />
      </UIField>
      <UIField label={t('campaigns.text', { language: languageNames.of(language) ?? language })}>
        <textarea
          className="app-control h-28 resize-none"
          maxLength={CAMPAIGN_TEXT_MAX}
          {...register(`texts.${language}.text`)}
        />
      </UIField>
    </div>
  );

  return (
    <form
      id={id}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      <UIField
        labelAs="div"
        label={t('campaigns.channels')}
        error={errors.push ? t('campaigns.channelError') : undefined}
      >
        <div className="flex flex-col gap-3">
          <Controller
            control={control}
            name="push"
            render={({ field }) => (
              <UICheckbox
                label={t('campaigns.push')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <UICheckbox
                label={t('campaigns.email')}
                description={t('campaigns.emailHint')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>
      </UIField>
      {textFields('pl')}
      <details open={CAMPAIGN_OTHER_LANGUAGES.some((language) => errors.texts?.[language])}>
        <summary
          data-ph-capture-attribute-label="Toggle other languages"
          className="cursor-pointer text-label font-medium"
        >
          {t('campaigns.otherLanguages')}
        </summary>
        <div className="mt-4 flex flex-col gap-4">
          {CAMPAIGN_OTHER_LANGUAGES.map((language) => textFields(language))}
        </div>
      </details>
      <UIField
        label={t('campaigns.link')}
        hint={t('campaigns.linkHint')}
        error={errors.link ? t('campaigns.linkError') : undefined}
      >
        <input
          inputMode="url"
          className="app-control"
          placeholder="https://uniezz.pl"
          {...register('link')}
        />
      </UIField>
      <Controller
        control={control}
        name="imageMediaId"
        render={({ field }) => (
          <CampaignImageField
            mediaId={field.value}
            savedUrl={field.value === campaign?.imageMediaId ? (campaign?.imageUrl ?? null) : null}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="universityIds"
        render={({ field }) => (
          <CampaignAudienceField value={field.value} onChange={field.onChange} />
        )}
      />
    </form>
  );
}
