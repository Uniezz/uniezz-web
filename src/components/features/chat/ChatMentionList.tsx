import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatMember } from '@/@types/chat';
import { cn } from '@/ui/cn';
import { UIAvatar } from '@/ui/components';
import { initials } from '@/utils';
import { authorName } from '@/utils/feed';

// the field keeps focus (and the phone keyboard stays open) while a name is picked
const keepFieldFocus = (event: MouseEvent) => event.preventDefault();

/** The group members an `@` can mention, over the message field. */
export function ChatMentionList({
  id,
  options,
  activeIndex,
  onPick,
}: {
  id: string;
  options: ChatMember[];
  activeIndex: number;
  onPick: (member: ChatMember) => void;
}) {
  const { t } = useTranslation();
  return (
    <ul
      id={id}
      role="listbox"
      aria-label={t('chat.mentionList')}
      onMouseDown={keepFieldFocus}
      className="absolute bottom-full left-0 z-10 mb-2 flex w-75 max-w-full flex-col gap-0.5 rounded-2xl border border-white-10 bg-surface p-1.5 shadow-lg"
    >
      {options.map((member, index) => {
        const name = authorName(member.student);
        return (
          <li
            key={member.student.id}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            data-ph-capture-attribute-label="Pick mention"
            onClick={() => onPick(member)}
            className={cn(
              'flex cursor-pointer items-center gap-2.5 rounded-xl p-2 hover:bg-white-5',
              index === activeIndex && 'bg-white-10 hover:bg-white-10',
            )}
          >
            <UIAvatar
              size="mobileSm"
              imgSrc={member.student.avatarUrl ?? undefined}
              avatarSymbols={initials(name)}
              alt=""
            />
            <span className="truncate text-label font-semibold text-white">{name}</span>
          </li>
        );
      })}
    </ul>
  );
}
