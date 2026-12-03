import {
  CalendarX,
  Copy,
  Flag,
  Forward,
  Pencil,
  Reply,
  SmilePlus,
  Trash2,
  Vote,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatMessageView, ChatReactionEmoji, Option } from '@/@types';
import { captureAnalytics } from '@/utils/analytics';
import { canActOnMessage, messageActions, type ChatMessageAction } from '@/utils/chatActions';
import { myChatReaction } from '@/utils/chatReactions';
import { toast } from '@/utils/mutationProgress';
import { useEndChatChoice, useReactToMessage } from './useChat';
import { useChatThreadActions } from './useChatThreadActions';

/** The menu of one message. An action is shown only when it has an option here. */
export function useChatMessageMenu(
  message: ChatMessageView,
  outgoing: boolean,
  onReport: (message: ChatMessageView) => void,
  onDelete: (message: ChatMessageView) => void,
) {
  const { t } = useTranslation();
  const thread = useChatThreadActions();
  const [isReactionsOpen, setIsReactionsOpen] = useState(false);
  const [isForwardOpen, setIsForwardOpen] = useState(false);
  const { mutate: setReaction } = useReactToMessage(message);
  const { mutate: endChoice } = useEndChatChoice();
  const myEmoji = myChatReaction(message);
  const canReact = canActOnMessage(message);
  const menuOptions: Partial<Record<ChatMessageAction, Option>> = {
    reply: thread ? { value: 'reply', label: t('chat.reply'), Icon: Reply } : undefined,
    copy: { value: 'copy', label: t('chat.copyText'), Icon: Copy },
    edit: thread ? { value: 'edit', label: t('chat.edit'), Icon: Pencil } : undefined,
    forward: { value: 'forward', label: t('chat.forward'), Icon: Forward },
    closePoll: { value: 'closePoll', label: t('chat.closePoll'), Icon: Vote },
    cancelEvent: { value: 'cancelEvent', label: t('chat.cancelEvent'), Icon: CalendarX },
    reactions: { value: 'reactions', label: t('chat.reactions'), Icon: SmilePlus },
    report: { value: 'report', label: t('chat.report'), Icon: Flag, danger: true },
    delete: { value: 'delete', label: t('chat.delete'), Icon: Trash2, danger: true },
  };
  const options = messageActions(message, outgoing).flatMap((action) => menuOptions[action] ?? []);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(message.body ?? '');
      captureAnalytics('message_copied');
      toast.success(t('chat.textCopied'));
    } catch {
      captureAnalytics('message_copy_failed');
      toast.error(t('apiState.error'));
    }
  }

  function selectAction(action: string) {
    if (action === 'reply') thread?.reply(message);
    if (action === 'copy') void copyText();
    if (action === 'edit') thread?.edit(message);
    if (action === 'forward') setIsForwardOpen(true);
    if (action === 'closePoll' || action === 'cancelEvent') endChoice(message);
    if (action === 'reactions') setIsReactionsOpen(true);
    if (action === 'report') onReport(message);
    if (action === 'delete') onDelete(message);
  }

  /** Picking the viewer's current emoji takes it back. */
  const react = (emoji: ChatReactionEmoji) => setReaction(emoji === myEmoji ? null : emoji);

  return {
    options,
    selectAction,
    canReact,
    myEmoji,
    react,
    isReactionsOpen,
    setIsReactionsOpen,
    isForwardOpen,
    setIsForwardOpen,
  };
}
