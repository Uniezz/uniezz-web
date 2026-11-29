import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHAT_STREAM_EVENTS, chatStreamEventSchema } from './chat';

test('chatStreamEventSchema reads known events and skips unknown ones', () => {
  assert.ok(
    chatStreamEventSchema.safeParse({
      event: 'message.created',
      data: { conversationId: 'c1', changeSeq: 3, message: {} },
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
    'read.updated',
    'ready',
    'reconnect',
  ]);
});
