import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatShareContent } from '@/@types';
import { useConversations, useEndReached, useShareToChat } from '@/hooks';
import {
  UIAvatar,
  UIButton,
  UIDialog,
  UIDialogFooter,
  UIEmpty,
  UIQueryError,
} from '@/ui/components';
import { chatAvatar, chatTitle, initials, toast } from '@/utils';
import { ChatPickerRow } from './ChatPickerRow';

/**
 * Picks a chat and sends it a forwarded message or a card of a post, course or notes; a pending
 * request takes neither.
 */
export function ChatShareDialog({
  content,
  open,
  onOpenChange,
}: {
  content: ChatShareContent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string>();
  const { mutate: share, isPending } = useShareToChat();
  const title = t(content.card ? 'chat.sendToChat' : 'chat.forward');

  function close(next: boolean) {
    onOpenChange(next);
    if (!next) setPicked(undefined);
  }

  function send() {
    if (!picked) return;
    share(
      { conversationId: picked, content },
      {
        onSuccess: () => {
          close(false);
          toast.success(t(content.card ? 'chat.cardSent' : 'chat.forwarded'));
        },
      },
    );
  }

  return (
    <UIDialog
      open={open}
      onOpenChange={close}
      dismissible={!isPending}
      placement="right"
      title={title}
      footer={
        <UIDialogFooter>
          <UIButton bg="secondary" disabled={isPending} onClick={() => close(false)}>
            {t('app.cancel')}
          </UIButton>
          <UIButton disabled={!picked || isPending} onClick={send}>
            {t('app.send')}
          </UIButton>
        </UIDialogFooter>
      }
    >
      {open && <ChatPicker label={title} picked={picked} onPick={setPicked} />}
    </UIDialog>
  );
}

function ChatPicker({
  label,
  picked,
  onPick,
}: {
  label: string;
  picked?: string;
  onPick: (id: string) => void;
}) {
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
      aria-label={label}
      aria-busy={isPending}
      className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto"
    >
      {chats.map((chat) => {
        const title = chatTitle(chat, t('app.accountDeleted'));
        return (
          <li key={chat.id}>
            <ChatPickerRow
              selected={chat.id === picked}
              onClick={() => onPick(chat.id)}
              label="Pick chat to send to"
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
