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
