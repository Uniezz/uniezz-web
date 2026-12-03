import type { ChatMessageView } from '@/@types';
import { shownChatReactions } from './chatReactions';

export type ChatMessageAction = 'copy' | 'reactions' | 'report' | 'delete';

/** A message that is still sending, deleted, or a system line takes no actions or reactions. */
export const canActOnMessage = ({ status, deletedAt, kind }: ChatMessageView) =>
  status !== 'sending' && !deletedAt && kind !== 'system';

/** What the student can do with a message. */
export function messageActions(message: ChatMessageView, outgoing: boolean): ChatMessageAction[] {
  if (!canActOnMessage(message)) return [];
  const { body, sender } = message;
  const actions: ChatMessageAction[] = [];
  if (body) actions.push('copy');
  if (shownChatReactions(message).length > 0) actions.push('reactions');
  if (outgoing) actions.push('delete');
  // The server does not take reports about deleted accounts.
  else if (sender.id !== null && !sender.deleted) actions.push('report');
  return actions;
}
