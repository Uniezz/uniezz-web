import type { ChatMessage, ChatReactionEmoji } from '@/@types';
import { shownChatReactions } from '@/utils';
import { ChatReaction } from './ChatReaction';

/** The reaction chips under a message; a chip toggles the viewer's reaction. */
export function ChatMessageReactions({
  message,
  onToggle,
}: {
  message: ChatMessage;
  onToggle: (emoji: ChatReactionEmoji) => void;
}) {
  return shownChatReactions(message).map(({ emoji, count, mine }) => (
    <ChatReaction
      key={emoji}
      emoji={emoji}
      count={count}
      selected={mine}
      aria-label={`${emoji} ${count}`}
      onClick={() => onToggle(emoji as ChatReactionEmoji)}
    />
  ));
}
