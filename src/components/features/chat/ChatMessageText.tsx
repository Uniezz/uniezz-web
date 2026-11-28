import { splitChatText } from '@/utils';

/** A message body with its links. */
export function ChatMessageText({ body }: { body: string }) {
  return splitChatText(body).map(({ kind, value }, index) =>
    kind === 'link' ? (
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
    ) : (
      value
    ),
  );
}
