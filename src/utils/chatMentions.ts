/** The `@word` the caret is in: `start` is the `@`, `end` the caret. */
export type MentionQuery = { start: number; end: number; query: string };

/** An `@` at the start or after a space, with no space typed after it yet. */
export function findMentionQuery(text: string, caret: number): MentionQuery | null {
  const match = /(?:^|\s)@([^\s@]*)$/.exec(text.slice(0, caret));
  if (!match) return null;
  const query = match[1] ?? '';
  return { start: caret - query.length - 1, end: caret, query };
}

/** Puts `@First Last ` in place of the typed `@word`; the caret goes after it. */
export function insertMention(text: string, { start, end }: MentionQuery, name: string) {
  const tail = text.slice(end);
  const mention = `@${name}${/^\s/.test(tail) ? '' : ' '}`;
  return { text: text.slice(0, start) + mention + tail, caret: start + mention.length };
}

/** The query starts the first or the last name, in any case. */
export function matchesMention(name: string, query: string) {
  const prefix = query.toLocaleLowerCase();
  return name
    .toLocaleLowerCase()
    .split(/\s+/)
    .some((word) => word.startsWith(prefix));
}
