import type { ChatMessageView } from '@/@types';
import { shownChatReactions } from './chatReactions';

export type ChatMessageAction =
  | 'reply'
  | 'copy'
  | 'edit'
  | 'forward'
  | 'closePoll'
  | 'cancelEvent'
  | 'reactions'
  | 'report'
  | 'delete';

/** A message that is still sending, deleted, or a system line takes no actions or reactions. */
export const canActOnMessage = ({ status, deletedAt, kind }: ChatMessageView) =>
  status !== 'sending' && !deletedAt && kind !== 'system';

/** What the student can do with a message. */
export function messageActions(message: ChatMessageView, outgoing: boolean): ChatMessageAction[] {
  if (!canActOnMessage(message)) return [];
  const { body, sender } = message;
  const actions: ChatMessageAction[] = ['reply'];
  if (body) actions.push('copy');
  // the server edits the text of my own text messages, not forwarded ones
  if (outgoing && body && message.kind === 'text' && !message.forward) actions.push('edit');
  // the server forwards text with its images, not polls or events
  if (!message.poll && !message.event) actions.push('forward');
  // the creator closes their poll, and cancels their event until it is over, as in the app
  if (outgoing && message.poll && !message.poll.closed) actions.push('closePoll');
  if (outgoing && message.event && !message.event.canceledAt && !message.event.ended)
    actions.push('cancelEvent');
  if (shownChatReactions(message).length > 0) actions.push('reactions');
  if (outgoing) actions.push('delete');
  // The server does not take reports about deleted accounts.
  else if (sender.id !== null && !sender.deleted) actions.push('report');
  return actions;
}
