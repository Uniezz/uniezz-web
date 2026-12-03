import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatMessage } from '@/@types';
import { useConversations, useEndReached, useForwardMessage } from '@/hooks';
import { UIAvatar, UIButton, UIDialog, UIEmpty, UIQueryError } from '@/ui/components';
import { apiErrorKey, chatAvatar, chatTitle, initials, toast } from '@/utils';
import { ChatPickerRow } from './ChatPickerRow';

/** Picks a chat and forwards the message there; a pending request takes no forwards. */
export function ChatForwardDialog({
  message,
  open,
  onOpenChange,
}: {
  message: ChatMessage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string>();
  const { mutate: forward, isPending } = useForwardMessage();

  function close(next: boolean) {
    onOpenChange(next);
    if (!next) setPicked(undefined);
  }

  function send() {
    if (!picked) return;
    forward(
      { conversationId: picked, messageId: message.id },
      {
        onSuccess: () => {
          close(false);
          toast.success(t('chat.forwarded'));
        },
        onError: (error) => toast.error(t(apiErrorKey(error)), { id: 'chat-forward-error' }),
      },
    );
  }

  return (
    <UIDialog
      open={open}
      onOpenChange={close}
      dismissible={!isPending}
      placement="bottom"
      title={t('chat.forward')}
      className="max-lg:rounded-t-feature max-lg:px-4"
    >
      {open && <ChatPicker picked={picked} onPick={setPicked} />}
      <div className="flex justify-end gap-3 pt-4">
        <UIButton bg="secondary" disabled={isPending} onClick={() => close(false)}>
          {t('app.cancel')}
        </UIButton>
        <UIButton disabled={!picked || isPending} onClick={send}>
          {t('app.send')}
        </UIButton>
      </div>
    </UIDialog>
  );
}

function ChatPicker({ picked, onPick }: { picked?: string; onPick: (id: string) => void }) {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useConversations();
  const endRef = useEndReached<HTMLLIElement>(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  });
  const chats = (data?.pages.flatMap((page) => page.items ?? []) ?? []).filter(
    ({ status }) => status !== 'pending',
  );

  if (isError) return <UIQueryError retry={() => void refetch()} />;
  if (!isPending && chats.length === 0) return <UIEmpty>{t('chat.noChatsToShare')}</UIEmpty>;
  return (
    <ul
      role="radiogroup"
      aria-label={t('chat.forward')}
      aria-busy={isPending}
      className="flex max-h-[50dvh] flex-col gap-1.5 overflow-y-auto"
    >
      {chats.map((chat) => {
        const title = chatTitle(chat, t('app.accountDeleted'));
        return (
          <li key={chat.id}>
            <ChatPickerRow
              selected={chat.id === picked}
              onClick={() => onPick(chat.id)}
              label="Pick chat to forward to"
            >
              <UIAvatar
                size="sm"
                imgSrc={chatAvatar(chat)}
                avatarSymbols={initials(title)}
                className="shrink-0"
                aria-hidden="true"
              />
              <span className="truncate font-semibold">{title}</span>
            </ChatPickerRow>
          </li>
        );
      })}
      <li ref={endRef} aria-hidden="true" />
    </ul>
  );
}
