import { Bell, BellOff, CheckCheck, LogOut, Pin, PinOff, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation, Option } from '@/@types';
import { toast } from '@/utils/mutationProgress';
import {
  useDeleteChatConversation,
  useLeaveChatGroup,
  useMarkChatRead,
  useUpdateMyChatConversation,
} from './useChat';

/** An action that asks first: deleting a direct chat for both students, or leaving a group. */
export type ConversationConfirm = 'deleteForBoth' | 'leave';

/** The menu of one chat list row: read, pin, mute, and delete or leave. */
export function useConversationMenu(conversation: ChatConversation) {
  const { t } = useTranslation();
  const { id, unreadCount, lastSeq, pinned, muted, kind } = conversation;
  const { mutate: markRead } = useMarkChatRead();
  const { mutate: updateMine } = useUpdateMyChatConversation(id);
  const { mutate: deleteChat, isPending: isDeleting } = useDeleteChatConversation(id);
  const { mutate: leave, isPending: isLeaving } = useLeaveChatGroup(id);
  const [confirming, setConfirming] = useState<ConversationConfirm | null>(null);
  const options: Option[] = [
    ...(unreadCount > 0
      ? [{ value: 'markRead', label: t('chat.markAsRead'), Icon: CheckCheck }]
      : []),
    pinned
      ? { value: 'unpin', label: t('chat.unpin'), Icon: PinOff }
      : { value: 'pin', label: t('chat.pin'), Icon: Pin },
    muted
      ? { value: 'unmute', label: t('chat.unmute'), Icon: Bell }
      : { value: 'mute', label: t('chat.mute'), Icon: BellOff },
    { value: 'deleteForMe', label: t('chat.deleteForMe'), Icon: Trash2, danger: true },
    kind === 'group'
      ? { value: 'leave', label: t('chat.leaveGroup'), Icon: LogOut, danger: true }
      : { value: 'deleteForBoth', label: t('chat.deleteForBoth'), Icon: Users, danger: true },
  ];

  function selectAction(action: string) {
    if (action === 'markRead')
      markRead(
        { conversationId: id, seq: lastSeq },
        { onError: () => toast.error(t('apiState.error')) },
      );
    if (action === 'pin' || action === 'unpin') updateMine({ pinned: action === 'pin' });
    if (action === 'mute' || action === 'unmute') updateMine({ muted: action === 'mute' });
    if (action === 'deleteForMe') deleteChat(false);
    if (action === 'deleteForBoth' || action === 'leave') setConfirming(action);
  }

  function confirm() {
    const done = { onSuccess: () => setConfirming(null) };
    if (confirming === 'deleteForBoth') deleteChat(true, done);
    if (confirming === 'leave')
      leave(undefined, { ...done, onError: () => toast.error(t('apiState.error')) });
  }

  return {
    options,
    selectAction,
    confirming,
    setConfirming,
    confirm,
    isConfirmPending: isDeleting || isLeaving,
  };
}
