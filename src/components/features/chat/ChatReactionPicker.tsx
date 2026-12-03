import { useTranslation } from 'react-i18next';

import type { ChatReactionEmoji } from '@/@types';
import { cn } from '@/ui/cn';
import { CHAT_REACTION_EMOJIS } from '@/utils';

export type ChatReactionPickerProps = {
  /** The viewer's current emoji; picking it again takes it back. */
  selected?: string;
  onPick: (emoji: ChatReactionEmoji) => void;
  className?: string;
};

/** The 12 reactions the server takes, at the top of a message's menu. */
export function ChatReactionPicker({ selected, onPick, className }: ChatReactionPickerProps) {
  const { t } = useTranslation();
  return (
    <div role="group" aria-label={t('chat.react')} className={cn('grid grid-cols-6', className)}>
      {CHAT_REACTION_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          aria-pressed={emoji === selected}
          data-ph-capture-attribute-label="React to message"
          onClick={() => onPick(emoji)}
          className={cn(
            'grid aspect-square place-items-center rounded-full text-xl transition-[background-color,scale] hover:bg-white-10 focus-visible:outline-2 focus-visible:outline-blue motion-safe:active:scale-90',
            emoji === selected && 'bg-blue-20',
          )}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
