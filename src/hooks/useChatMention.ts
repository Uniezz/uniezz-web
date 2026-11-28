import { type KeyboardEvent, type SyntheticEvent, useId, useRef, useState } from 'react';

import type { ChatMember } from '@/@types/chat';
import {
  type MentionQuery,
  authorName,
  findMentionQuery,
  insertMention,
  matchesMention,
} from '@/utils';
import { useChatMembers } from './useChat';
import { useMyProfile } from './useMyProfile';

// A group has at most 50 members; typing more letters narrows the list.
const MENTION_LIST_SIZE = 6;

/**
 * `@` mentions in a group's message field. Spread `fieldProps` on the textarea and call
 * `handleKeyDown` first in its key handler. `onInsert` gets the text with the picked name.
 */
export function useChatMention(
  conversationId: string,
  isGroup: boolean,
  onInsert: (text: string) => void,
) {
  const listId = useId();
  const field = useRef<HTMLTextAreaElement | null>(null);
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
        .slice(0, MENTION_LIST_SIZE)
    : [];
  const isOpen = options.length > 0;

  // React fires `select` on each caret move, typing included
  function track({ currentTarget }: SyntheticEvent<HTMLTextAreaElement>) {
    field.current = currentTarget;
    const { value, selectionStart } = currentTarget;
    const query = isGroup ? findMentionQuery(value, selectionStart) : null;
    setMention(query && { text: value, query });
    setActiveIndex(0);
  }

  const close = () => setMention(null);

  function pick({ student }: ChatMember) {
    if (!mention) return;
    const next = insertMention(mention.text, mention.query, authorName(student));
    close();
    onInsert(next.text);
    // after React writes the new text, the caret goes after the name
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(next.caret, next.caret);
    });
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

  const fieldProps = {
    'aria-autocomplete': 'list' as const,
    'aria-controls': isOpen ? listId : undefined,
    'aria-activedescendant': isOpen ? `${listId}-${activeIndex}` : undefined,
    onSelect: track,
    onBlur: close,
  };

  return { listId, options, activeIndex, isOpen, fieldProps, pick, handleKeyDown };
}
