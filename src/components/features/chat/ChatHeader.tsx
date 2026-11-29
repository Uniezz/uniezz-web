import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation } from '@/@types';
import { UIAvatar, UIButton } from '@/ui/components';
import { chatAvatar, chatTitle, initials } from '@/utils';

export function ChatHeader({
  conversation,
  onBack,
}: {
  conversation: ChatConversation;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const title = chatTitle(conversation, t('app.accountDeleted'));
  const heading = (
    <>
      <UIAvatar
        imgSrc={chatAvatar(conversation)}
        avatarSymbols={initials(title)}
        className="max-lg:*:size-8"
      />
      <h2 className="min-w-0 truncate text-section font-semibold max-lg:text-base">{title}</h2>
    </>
  );
  return (
    <div className="flex items-center gap-3 border-b border-white-5 px-5 py-4 max-lg:gap-2.5 max-lg:border-b-0 max-lg:px-4 max-lg:py-2">
      <UIButton
        bg="transparent"
        size="icon"
        className="lg:hidden"
        aria-label={t('app.back')}
        onClick={onBack}
      >
        <ArrowLeft size={18} />
      </UIButton>
      {conversation.kind === 'group' ? (
        <Link
          to="/chat/group/$conversationId"
          params={{ conversationId: conversation.id }}
          data-ph-capture-attribute-label="Open group info"
          className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-blue"
        >
          {heading}
        </Link>
      ) : (
        heading
      )}
    </div>
  );
}
