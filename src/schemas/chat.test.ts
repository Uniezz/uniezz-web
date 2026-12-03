import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHAT_STREAM_EVENTS, chatStreamEventSchema } from './chat';

test('chatStreamEventSchema reads known events and skips unknown ones', () => {
  assert.ok(
    chatStreamEventSchema.safeParse({
      event: 'message.created',
      data: {
        conversationId: 'c1',
        changeSeq: 3,
        message: { id: 'm1', seq: 1, changeSeq: 3 },
      },
    }).success,
  );
  assert.ok(
    chatStreamEventSchema.safeParse({
      event: 'typing',
      data: { conversationId: 'c1', userId: 'u1' },
    }).success,
  );
  assert.ok(!chatStreamEventSchema.safeParse({ event: 'typing.started', data: {} }).success);
  assert.ok(!chatStreamEventSchema.safeParse({ event: 'message.created', data: {} }).success);
});

test('CHAT_STREAM_EVENTS lists every event the stream sends', () => {
  assert.deepEqual([...CHAT_STREAM_EVENTS].sort(), [
    'auth_expired',
    'conversation.removed',
    'conversation.updated',
    'message.created',
    'message.updated',
    'presence.updated',
    'read.updated',
    'ready',
    'reconnect',
    'typing',
  ]);
});
