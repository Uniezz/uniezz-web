import { type KeyboardEvent, useState } from 'react';

import type { ChatMember } from '@/@types/chat';
import { authorName } from '@/utils/feed';
import {
  type MentionQuery,
  findMentionQuery,
  insertMention,
  matchesMention,
} from '@/utils/chatMentions';
import { useChatMembers } from './useChat';
import { useMyProfile } from './useMyProfile';

type Field = { value: string; selectionStart: number | null };

/**
 * `@` mentions in a group's message field. Call `track` on input and caret moves.
 * `onInsert` gets the new text and caret position.
 */
export function useChatMention(
  conversationId: string,
  isGroup: boolean,
  onInsert: (text: string, caret: number) => void,
) {
  const [mention, setMention] = useState<{ text: string; query: MentionQuery } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { data: me } = useMyProfile();
  const { data: memberPage } = useChatMembers(conversationId, isGroup);

  const options = mention
    ? (memberPage?.items ?? [])
        .filter(
          ({ student }) =>
            student.id &&
            student.id !== me?.id &&
            matchesMention(authorName(student), mention.query.query),
        )
        .slice(0, 6)
    : [];
  const isOpen = options.length > 0;

  function track({ value, selectionStart }: Field) {
    const query = isGroup ? findMentionQuery(value, selectionStart ?? value.length) : null;
    setMention(query && { text: value, query });
    setActiveIndex(0);
  }

  const close = () => setMention(null);

  function pick({ student }: ChatMember) {
    if (!mention) return;
    const next = insertMention(mention.text, mention.query, authorName(student));
    close();
    onInsert(next.text, next.caret);
  }

  /** Arrows, Enter, Tab and Escape while the list is open; `true` when the key was used. */
  function handleKeyDown(event: KeyboardEvent) {
    if (!isOpen) return false;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) setActiveIndex((index) => (index + step + options.length) % options.length);
    else if (event.key === 'Enter' || event.key === 'Tab') pick(options[activeIndex]!);
    else if (event.key === 'Escape') close();
    else return false;
    event.preventDefault();
    return true;
  }

  return { options, activeIndex, isOpen, track, pick, close, handleKeyDown };
}
