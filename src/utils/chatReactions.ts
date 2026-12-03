import type { ChatMessage, ChatReactionEmoji } from '@/@types';

/** The reaction picker's emojis, in the API's order. */
export const CHAT_REACTION_EMOJIS: ChatReactionEmoji[] = [
  '👍',
  '👎',
  '❤️',
  '🔥',
  '😂',
  '😮',
  '😢',
  '🙏',
  '👏',
  '🎉',
  '🤔',
  '💯',
];

export const isChatReactionEmoji = (emoji: string): emoji is ChatReactionEmoji =>
  (CHAT_REACTION_EMOJIS as string[]).includes(emoji);

/** The reactions the app can draw; the API may add emojis this version does not know. */
export const shownChatReactions = (message: ChatMessage) =>
  (message.reactions ?? []).filter(({ emoji }) => isChatReactionEmoji(emoji));

/** The viewer's emoji on a message, or undefined before they react. */
export const myChatReaction = (message: ChatMessage) =>
  message.reactions?.find(({ mine }) => mine)?.emoji;

/**
 * The message as it reads once the viewer's reaction becomes `emoji`, before the server answers; null
 * takes it back. Most used first, as the server sorts them.
 */
export function reactedMessage<T extends ChatMessage>(message: T, emoji: string | null): T {
  const reactions = (message.reactions ?? [])
    .map((reaction) =>
      reaction.mine ? { ...reaction, count: reaction.count - 1, mine: false } : reaction,
    )
    .map((reaction) =>
      reaction.emoji === emoji ? { ...reaction, count: reaction.count + 1, mine: true } : reaction,
    );
  const isNew = emoji !== null && !reactions.some((reaction) => reaction.emoji === emoji);
  return {
    ...message,
    reactions: [...reactions, ...(isNew ? [{ emoji, count: 1, mine: true }] : [])]
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count),
  };
}
