import type { ChatMessageView } from '@/@types';
import { shownChatCard } from '@/utils';
import { ChatEventCard } from './ChatEventCard';
import { ChatLocationCard } from './ChatLocationCard';
import { ChatPollCard } from './ChatPollCard';
import { ChatSharedCard } from './ChatSharedCard';

/** A message's poll, event, location or shared card, when it has one. */
export function ChatMessageContent({
  message,
  outgoing,
}: {
  message: ChatMessageView;
  outgoing: boolean;
}) {
  if (message.deletedAt) return null;
  const card = shownChatCard(message);
  if (card) return <ChatSharedCard card={card} />;
  if (message.poll)
    return <ChatPollCard message={message} poll={message.poll} outgoing={outgoing} />;
  if (message.event)
    return <ChatEventCard message={message} event={message.event} outgoing={outgoing} />;
  if (message.location) return <ChatLocationCard location={message.location} />;
  return null;
}
