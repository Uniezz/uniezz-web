import deburr from 'lodash/deburr';
export type ChatTextPart = { kind: 'text' | 'link'; value: string };

// a sentence's closing mark after a link is not part of it
const LINK_END = /[.,!?:;)\]'"]+$/;
const LINK = /https?:\/\/[^\s<]+/gu;

/** Splits a message into plain text and `http(s)` links. */
export function splitChatText(body: string): ChatTextPart[] {
  const parts: ChatTextPart[] = [];
  const pushText = (value: string) => {
    if (!value) return;
    const last = parts.at(-1);
    if (last?.kind === 'text') last.value += value;
    else parts.push({ kind: 'text', value });
  };
  let index = 0;
  for (const match of body.matchAll(LINK)) {
    pushText(body.slice(index, match.index));
    const [value] = match;
    const link = value.replace(LINK_END, '');
    parts.push({ kind: 'link', value: link });
    pushText(value.slice(link.length));
    index = match.index + value.length;
  }
  pushText(body.slice(index));
  return parts;
}

const SHORT_LINK_LENGTH = 40;

/** A link as a message shows it: without the scheme and www, cut after 40 characters. */
export function shortChatLink(url: string): string {
  const shown = url.replace(/^https?:\/\/(www\.)?/i, '');
  const chars = [...shown];
  return chars.length > SHORT_LINK_LENGTH
    ? `${chars.slice(0, SHORT_LINK_LENGTH).join('')}…`
    : shown;
}

/** A thread search's words as highlightRuns matches them: case and accents folded. */
export const highlightWords = (query: string) =>
  deburr(query).toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Splits a message into the runs a thread search marks and those it leaves: every word matches with
 * case and accents ignored, and a combining mark stays with its letter.
 */
export function highlightRuns(value: string, words: string[]) {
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
  return runs;
}
