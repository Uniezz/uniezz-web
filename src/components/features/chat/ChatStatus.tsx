import { useTranslation } from 'react-i18next';

import type { ChatConversation } from '@/@types';
import { useChatMembers, useChatTyping } from '@/hooks';
import { cn } from '@/ui/cn';
import { authorName, chatStatusLine } from '@/utils';

/** The line under a chat's name: who is typing, online or last seen, or a group's member count. */
export function ChatStatus({
  conversation,
  className,
}: {
  conversation: ChatConversation;
  className?: string;
}) {
  const { t, i18n } = useTranslation();
  const isGroup = conversation.kind === 'group';
  const typingIds = useChatTyping(conversation.id);
  const { data: members } = useChatMembers(conversation.id, isGroup && typingIds.length > 0);
  const names = new Map(
    (members?.items ?? []).flatMap(({ student }) =>
      student.id ? [[student.id, authorName(student) || t('apiState.student')] as const] : [],
    ),
  );
  const status = chatStatusLine(conversation, typingIds, names, t, i18n.language);
  if (!status) return null;
  const isLive = typingIds.length > 0 || conversation.presence?.online;
  return (
    <span
      aria-live="polite"
      className={cn(
        'flex min-w-0 items-center gap-1.5 text-micro',
        isLive ? 'text-sky' : 'text-secondary',
        className,
      )}
    >
      {typingIds.length > 0 && (
        <span className="flex shrink-0 gap-0.75" aria-hidden="true">
          {[0, 160, 320].map((delay) => (
            <span
              key={delay}
              className="size-1 rounded-full bg-sky motion-safe:animate-typing-dot"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
      )}
      <span className="truncate">{status}</span>
    </span>
  );
}
