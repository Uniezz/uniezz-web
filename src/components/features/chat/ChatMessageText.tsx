import { createContext, useContext } from 'react';
import deburr from 'lodash/deburr';
import { shortChatLink, splitChatText } from '@/utils';

export const ChatHighlight = createContext('');

/** Lights a bubble up once for each jump to it: a new `jump` restarts the flash. Its bubble is `relative isolate`. */
export const ChatMessageFlash = ({ jump }: { jump: number }) => (
  <span
    key={jump}
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-white-20 motion-safe:animate-message-flash"
  />
);
function highlight(value: string, words: string[]) {
  if (!words.length) return value;
  const pieces = Array.from(value);
  const folded = pieces.map((c) => deburr(c).toLowerCase());
  const text = folded.join('');
  const hits = new Set<number>();
  for (const word of words) {
    for (let start = text.indexOf(word); start !== -1; start = text.indexOf(word, start + 1))
      for (let i = start; i < start + word.length; i++) hits.add(i);
  }
  const runs: { value: string; marked: boolean }[] = [];
  let offset = 0;
  pieces.forEach((c, i) => {
    const last = runs.at(-1);
    const marked = folded[i] ? hits.has(offset) : Boolean(last?.marked);
    if (last && last.marked === marked) last.value += c;
    else runs.push({ value: c, marked });
    offset += folded[i].length;
  });
  return runs.map((run, i) => (run.marked ? <mark key={i}>{run.value}</mark> : run.value));
}

/** A message body with its links. */
export function ChatMessageText({ body }: { body: string }) {
  const words = deburr(useContext(ChatHighlight)).toLowerCase().split(/\s+/).filter(Boolean);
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
