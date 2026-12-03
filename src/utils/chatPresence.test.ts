import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TFunction } from 'i18next';
import { chatStatusLine, lastSeenText } from './chatPresence';

const t = ((key: string, options?: Record<string, unknown>) =>
  options ? `${key} ${JSON.stringify(options)}` : key) as unknown as TFunction;
const NOW = Date.parse('2026-06-15T12:00:00');

test('lastSeenText says today, yesterday, or the date', () => {
  assert.match(
    lastSeenText(Date.parse('2026-06-15T09:30:00'), t, 'en-GB', NOW),
    /^chat.lastSeenAt/,
  );
  assert.match(
    lastSeenText(Date.parse('2026-06-14T09:30:00'), t, 'en-GB', NOW),
    /^chat.lastSeenYesterday/,
  );
  assert.match(lastSeenText(Date.parse('2025-01-02T09:30:00'), t, 'en-GB', NOW), /2025/);
});

test('chatStatusLine puts typing first, then presence or members', () => {
  const direct = { kind: 'direct' as const, memberCount: null };
  const names = new Map([['u1', 'Anna']]);
  assert.equal(chatStatusLine(direct, ['u1'], names, t, 'en'), 'chat.typing');
  assert.equal(
    chatStatusLine({ ...direct, presence: { online: true, lastSeenAt: null } }, [], names, t, 'en'),
    'chat.online',
  );
  assert.equal(
    chatStatusLine(
      { ...direct, presence: { online: false, lastSeenAt: null } },
      [],
      names,
      t,
      'en',
    ),
    'chat.lastSeenRecently',
  );
  assert.match(
    chatStatusLine({ kind: 'group', memberCount: 3 }, ['u1'], names, t, 'en')!,
    /typingName.*Anna/,
  );
});
