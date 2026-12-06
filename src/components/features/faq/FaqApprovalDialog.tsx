import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FaqEntry, FaqLanguage } from '@/@types';
import { useApproveFaqProposal } from '@/hooks';
import { faqTextsSchema, type FaqTextsFormSchema } from '@/schemas';
import {
  UIButton,
  UIDialog,
  UIDialogFooter,
  UIField,
  UITabs,
  UITabsList,
  UITabsTrigger,
} from '@/ui/components';
import { LNG_OPTIONS, apiErrorKey, toast, EMPTY_FAQ_ENTRY } from '@/utils';

/** A moderator writes the proposal in every language before it is published. */
export function FaqApprovalDialog({
  proposal,
  onClose,
}: {
  proposal: FaqEntry;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const formId = useId();
  const [language, setLanguage] = useState<FaqLanguage>(proposal.language);
  const { mutateAsync: approve, isPending } = useApproveFaqProposal();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FaqTextsFormSchema>({
    resolver: zodResolver(faqTextsSchema),
    defaultValues: {
      pl: EMPTY_FAQ_ENTRY,
      en: EMPTY_FAQ_ENTRY,
      uk: EMPTY_FAQ_ENTRY,
      ru: EMPTY_FAQ_ENTRY,
      be: EMPTY_FAQ_ENTRY,
      de: EMPTY_FAQ_ENTRY,
      es: EMPTY_FAQ_ENTRY,
      [proposal.language]: { question: proposal.question, answer: proposal.answer },
    },
  });
  const tabs = LNG_OPTIONS.map(({ value, label }) => ({
    id: value as FaqLanguage,
    label: errors[value as FaqLanguage] ? `${label} •` : label,
  }));

  async function submit(texts: FaqTextsFormSchema) {
    try {
      await approve({ id: proposal.id, texts });
      toast.success(t('faq.approved'));
      onClose();
    } catch (error) {
      toast.error(t(apiErrorKey(error)));
    }
  }

  return (
    <UIDialog
      placement="right"
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      dismissible={!isPending}
      title={t('faq.translateTitle')}
      description={t('faq.translateDescription')}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" onClick={onClose} disabled={isPending}>
            {t('app.cancel')}
          </UIButton>
          <UIButton type="submit" form={formId} disabled={isPending}>
            {t('faq.approve')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      <form
        id={formId}
        className="flex min-h-0 flex-1 flex-col gap-4"
        onSubmit={handleSubmit(submit, (invalid) =>
          // Hidden tabs can't show their errors, so open the first language that needs work.
          setLanguage(tabs.find(({ id }) => invalid[id])?.id ?? language),
        )}
      >
        <UITabs value={language} onValueChange={setLanguage} variant="underline">
          <UITabsList aria-label={t('faq.translateTitle')} className="shrink-0">
            {tabs.map((tab) => (
              <UITabsTrigger
                key={tab.id}
                value={tab.id}
                id={`faq-translation-tab-${tab.id}`}
                aria-controls="faq-translation-tab-panel"
                data-ph-capture-attribute-label={`View faq-translation ${tab.id}`}
              >
                {tab.label}
              </UITabsTrigger>
            ))}
          </UITabsList>
        </UITabs>
        <div
          key={language}
          id="faq-translation-tab-panel"
          role="tabpanel"
          aria-labelledby={`faq-translation-tab-${language}`}
          className="flex min-h-0 flex-1 flex-col gap-4"
        >
          <UIField
            label={t('faq.question')}
            error={errors[language]?.question ? t('app.required') : undefined}
          >
            <input
              autoComplete="off"
              className="app-control"
              maxLength={200}
              {...register(`${language}.question`)}
            />
          </UIField>
          <UIField
            label={t('faq.answer')}
            error={errors[language]?.answer ? t('app.required') : undefined}
          >
            <textarea
              className="app-control h-62.5 resize-none"
              maxLength={2000}
              {...register(`${language}.answer`)}
            />
          </UIField>
        </div>
      </form>
    </UIDialog>
  );
}
