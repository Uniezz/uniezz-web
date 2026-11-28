import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useChatDraft } from '@/hooks/useChatDraft';

/** A chat row's preview: the unsent text with a red "Draft:", or the last message when there is none. */
export function ChatDraftPreview({
  conversationId,
  children,
}: {
  conversationId: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const draft = useChatDraft(conversationId);
  if (!draft) return children;
  return (
    <>
      <span className="text-red">{t('chat.draftLabel')}</span> {draft}
    </>
  );
}
