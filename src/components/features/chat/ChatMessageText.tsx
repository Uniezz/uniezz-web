import { useChatMembers } from '@/hooks';
import { cn } from '@/ui/cn';
import { splitChatText } from '@/utils/chatText';
import { authorName } from '@/utils/feed';

/** A message body with its links and `@` mentions of group members. */
export function ChatMessageText({
  body,
  conversationId,
  outgoing,
}: {
  body: string;
  conversationId: string;
  outgoing: boolean;
}) {
  // only reads the members the group's composer already loaded; a direct chat has none
  const { data: memberPage } = useChatMembers(conversationId, false);
  const names = (memberPage?.items ?? []).flatMap(({ student }) =>
    student.deleted ? [] : [authorName(student)],
  );

  return splitChatText(body, names).map(({ kind, value }, index) => {
    if (kind === 'link') {
      return (
        <a
          key={index}
          href={value}
          target="_blank"
          rel="noopener noreferrer nofollow"
          data-ph-capture-attribute-label="Open chat link"
          className="break-all underline underline-offset-2 hover:opacity-80"
        >
          {value}
        </a>
      );
    }
    if (kind === 'mention') {
      return (
        <span key={index} className={cn('font-semibold', outgoing ? 'text-white' : 'text-sky')}>
          {value}
        </span>
      );
    }
    return value;
  });
}
