import type { ChatMessage, ChatReactionEmoji } from '@/@types';
import { cn } from '@/ui/cn';
import { shownChatReactions } from '@/utils';
import { bubbleReactionStyles } from './variants';

/**
 * The reaction chips at the start of a bubble's time line; a chip toggles the viewer's reaction. The
 * row keeps the time line's height, so a first reaction does not move the thread, as in the app.
 */
export function ChatMessageReactions({
  message,
  outgoing,
  onToggle,
  className,
}: {
  message: ChatMessage;
  outgoing: boolean;
  onToggle: (emoji: ChatReactionEmoji) => void;
  className?: string;
}) {
  const reactions = shownChatReactions(message);
  if (reactions.length === 0) {
    // the meta row keeps this height, so a reaction that arrives later does not resize the row
    return <span className={cn('mr-auto h-5 shrink-0', className)} aria-hidden="true" />;
  }
  return (
    <span className={cn('-my-0.5 mr-auto flex min-w-0 flex-wrap gap-1', className)}>
      {reactions.map(({ emoji, count, mine }) => (
        <button
          key={emoji}
          type="button"
          aria-pressed={mine}
          aria-label={`${emoji} ${count}`}
          data-ph-capture-attribute-label="Toggle message reaction"
          onClick={(event) => {
            // a chip sits inside the bubble, whose click may open a photo
            event.stopPropagation();
            onToggle(emoji as ChatReactionEmoji);
          }}
          className={bubbleReactionStyles({ mine, outgoing })}
        >
          <span aria-hidden="true">{emoji}</span>
          <span aria-hidden="true">{count}</span>
        </button>
      ))}
    </span>
  );
}
