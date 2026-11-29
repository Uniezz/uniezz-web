import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation } from '@/@types';
import { UIAvatar, UIButton } from '@/ui/components';
import { chatAvatar, chatTitle, initials } from '@/utils';

export function ChatHeader({
  conversation,
  onBack,
  children,
  searchOpen,
}: {
  conversation: ChatConversation;
  onBack: () => void;
  children: React.ReactNode;
  searchOpen: boolean;
}) {
  const { t } = useTranslation();
  const title = chatTitle(conversation, t('app.accountDeleted'));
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
      {!searchOpen && (
        <>
          <UIAvatar
            imgSrc={chatAvatar(conversation)}
            avatarSymbols={initials(title)}
            className="max-lg:*:size-8"
          />
          <h2 className="text-section font-semibold max-lg:min-w-0 max-lg:truncate max-lg:text-base">
            {title}
          </h2>
        </>
      )}
      {children}
    </div>
  );
}
