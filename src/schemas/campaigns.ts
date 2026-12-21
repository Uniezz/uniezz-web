import { z } from 'zod';
import type { Campaign, CampaignBody, CampaignFormInput, CampaignFormSchema } from '@/@types';

export const CAMPAIGN_TITLE_MAX = 100;
export const CAMPAIGN_TEXT_MAX = 2000;
export const CAMPAIGN_OTHER_LANGUAGES = ['en', 'uk', 'ru', 'be', 'de', 'es'] as const;

const requiredText = z.object({
  title: z.string().trim().min(1).max(CAMPAIGN_TITLE_MAX),
  text: z.string().trim().min(1).max(CAMPAIGN_TEXT_MAX),
});
// Both fields or neither: a push needs a title and a text.
const optionalText = z
  .object({
    title: z.string().trim().max(CAMPAIGN_TITLE_MAX),
    text: z.string().trim().max(CAMPAIGN_TEXT_MAX),
  })
  .refine(({ title, text }) => Boolean(title) === Boolean(text));

export const campaignSchema = z
  .object({
    push: z.boolean(),
    email: z.boolean(),
    texts: z.object({
      pl: requiredText,
      en: optionalText,
      uk: optionalText,
      ru: optionalText,
      be: optionalText,
      de: optionalText,
      es: optionalText,
    }),
    link: z.union([z.literal(''), z.url({ protocol: /^https$/ })]),
    imageMediaId: z.string().nullable(),
    universityIds: z.array(z.string()),
  })
  .refine(({ push, email }) => push || email, { path: ['push'] });

export function campaignFormValues(campaign?: Campaign): CampaignFormInput {
  const text = (language: string) => ({
    title: campaign?.texts[language]?.title ?? '',
    text: campaign?.texts[language]?.text ?? '',
  });
  return {
    push: campaign?.push ?? true,
    email: campaign?.email ?? false,
    texts: {
      pl: text('pl'),
      en: text('en'),
      uk: text('uk'),
      ru: text('ru'),
      be: text('be'),
      de: text('de'),
      es: text('es'),
    },
    link: campaign?.link ?? '',
    imageMediaId: campaign?.imageMediaId ?? null,
    universityIds: campaign?.universityIds ?? [],
  };
}

/** The form values as the API body; empty optional fields and languages are left out. */
export function campaignBody(values: CampaignFormSchema): CampaignBody {
  return {
    push: values.push,
    email: values.email,
    texts: Object.fromEntries(Object.entries(values.texts).filter(([, { title }]) => title)),
    universityIds: values.universityIds,
    ...(values.link && { link: values.link }),
    ...(values.imageMediaId && { imageMediaId: values.imageMediaId }),
  };
}
