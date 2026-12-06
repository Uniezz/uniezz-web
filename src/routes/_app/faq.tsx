import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FaqList, FaqPending, FaqProposalDialog, FaqProposals } from '@/components/features/faq';
import { usePendingFaqProposals } from '@/hooks';
import { UIButton, UITabs, UITabsList, UITabsTrigger, UITopbar } from '@/ui/components';

export const Route = createFileRoute('/_app/faq')({ component: FAQPage });

function FAQPage() {
  return <FaqDesktopPage />;
}

function FaqDesktopPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'all' | 'mine' | 'pending'>('all');
  const [isProposing, setIsProposing] = useState(false);
  // A 403 from the pending list means the student isn't a moderator, so the tab stays hidden.
  const { data: pending } = usePendingFaqProposals();
  const tabs = [
    { id: 'all' as const, label: t('faq.allQuestions') },
    { id: 'mine' as const, label: t('faq.myProposals') },
    ...(pending ? [{ id: 'pending' as const, label: t('faq.pending') }] : []),
  ];

  return (
    <div className="flex h-[calc(100svh-56px)] min-h-0 flex-col">
      <UITopbar title={t('faq.title')}>
        <UIButton
          size="sm"
          leftIcon={Plus}
          onClick={() => setIsProposing(true)}
          className="h-9 min-h-9 shrink-0 px-3 py-0 text-detail whitespace-nowrap"
        >
          {t('faq.propose')}
        </UIButton>
      </UITopbar>
      <UITabs value={tab} onValueChange={setTab} variant="underline">
        <UITabsList aria-label={t('faq.title')} className="mb-4 shrink-0">
          {tabs.map((tab) => (
            <UITabsTrigger
              key={tab.id}
              value={tab.id}
              id={`faq-tab-${tab.id}`}
              aria-controls="faq-tab-panel"
              data-ph-capture-attribute-label={`View faq ${tab.id}`}
            >
              {tab.label}
            </UITabsTrigger>
          ))}
        </UITabsList>
      </UITabs>
      <div
        id="faq-tab-panel"
        role="tabpanel"
        aria-labelledby={`faq-tab-${tab}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        {tab === 'all' ? <FaqList /> : tab === 'mine' ? <FaqProposals /> : <FaqPending />}
      </div>
      <FaqProposalDialog open={isProposing} onClose={() => setIsProposing(false)} />
    </div>
  );
}
