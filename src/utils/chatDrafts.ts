/** Unsent text per chat. It is saved in localStorage, so it stays after a reload. */
const STORAGE_KEY = 'uniezz:chat-drafts';
const listeners = new Set<() => void>();
let drafts: Map<string, string> | undefined;

function readDrafts() {
  if (drafts) return drafts;
  try {
    drafts = new Map(Object.entries(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')));
  } catch {
    // Storage can be unavailable in private browsing; drafts then live until a reload.
    drafts = new Map();
  }
  return drafts;
}

function saveDrafts(next: Map<string, string>) {
  try {
    if (next.size) localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(next)));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be full or unavailable; the draft still stays in memory.
  }
  listeners.forEach((listener) => listener());
}

export const getChatDraft = (conversationId: string) => readDrafts().get(conversationId) ?? '';

export function setChatDraft(conversationId: string, text: string) {
  const current = readDrafts();
  const next = text.trim() ? text : '';
  if ((current.get(conversationId) ?? '') === next) return;
  if (next) current.set(conversationId, next);
  else current.delete(conversationId);
  saveDrafts(current);
}

/** The next student on this browser must not see the drafts. */
export function clearChatDrafts() {
  drafts = new Map();
  saveDrafts(drafts);
}

export function subscribeChatDrafts(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The draft key of a first message to a student who has no conversation with you yet. */
export const chatRequestDraftKey = (userId: string) => `request:${userId}`;
