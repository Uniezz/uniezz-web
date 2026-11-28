export type ChatTextPart = { kind: 'text' | 'link' | 'mention'; value: string };

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// a sentence's closing mark after a link is not part of it
const LINK_END = /[.,!?:;)\]'"]+$/;

/**
 * Splits a message into plain text, `http(s)` links and `@First Last` mentions of `names`.
 * A mention starts the text or follows a space, as the composer inserts it.
 */
export function splitChatText(body: string, names: readonly string[]): ChatTextPart[] {
  const mentions = [...names]
    .filter(Boolean)
    // the longer name wins when one starts another
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  const mention = mentions.length ? `|(?<=^|\\s)@(?:${mentions.join('|')})(?![\\p{L}\\p{N}])` : '';
  const pattern = new RegExp(`https?://[^\\s<]+${mention}`, 'gu');

  const parts: ChatTextPart[] = [];
  const pushText = (value: string) => {
    if (!value) return;
    const last = parts.at(-1);
    if (last?.kind === 'text') last.value += value;
    else parts.push({ kind: 'text', value });
  };
  let index = 0;
  for (const match of body.matchAll(pattern)) {
    pushText(body.slice(index, match.index));
    const [value] = match;
    if (value.startsWith('@')) parts.push({ kind: 'mention', value });
    else {
      const link = value.replace(LINK_END, '');
      parts.push({ kind: 'link', value: link });
      pushText(value.slice(link.length));
    }
    index = match.index + value.length;
  }
  pushText(body.slice(index));
  return parts;
}
