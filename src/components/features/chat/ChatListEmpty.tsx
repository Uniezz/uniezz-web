import { useTranslation } from 'react-i18next';

import { UIButton, UIEmpty } from '@/ui/components';

/** The chat list without rows: no match for the search, or no chats at all yet. */
export function ChatListEmpty({ isSearching }: { isSearching: boolean }) {
  const { t } = useTranslation();
  return (
    <UIEmpty>
      <p className="text-body font-semibold">
        {t(isSearching ? 'chat.noChatsFound' : 'chat.noChatsYet')}
      </p>
      <p className="mt-1 text-label text-secondary">
        {t(isSearching ? 'chat.noChatsFoundHint' : 'chat.noChatsYetHint')}
      </p>
      {isSearching ? null : (
        // the phone shows this over the list, which leaves clicks to the list
        <UIButton
          navigateTo="/connections/students"
          bg="secondary"
          className="pointer-events-auto mx-auto mt-4"
        >
          {t('chat.findPeople')}
        </UIButton>
      )}
    </UIEmpty>
  );
}
