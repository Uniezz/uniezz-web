import { createContext, useContext } from 'react';
import { highlightRuns, highlightWords, shortChatLink, splitChatText } from '@/utils';

export const ChatHighlight = createContext('');

function highlight(value: string, words: string[]) {
  if (!words.length) return value;
  return highlightRuns(value, words).map((run, i) =>
    run.marked ? <mark key={i}>{run.value}</mark> : run.value,
  );
}

/** A message body with its links. */
export function ChatMessageText({ body }: { body: string }) {
  const words = highlightWords(useContext(ChatHighlight));
  return splitChatText(body).map(({ kind, value }, index) =>
    kind === 'link' ? (
      <a
        key={index}
        href={value}
        title={value}
        target="_blank"
        rel="noopener noreferrer nofollow"
        data-ph-capture-attribute-label="Open chat link"
        className="break-all underline underline-offset-2 hover:opacity-80"
      >
        {highlight(shortChatLink(value), words)}
      </a>
    ) : (
      highlight(value, words)
    ),
  );
}
