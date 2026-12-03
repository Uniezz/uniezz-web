import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage } from '@/@types';
import { reactedMessage } from './chatReactions';

const message = (reactions: ChatMessage['reactions']) => ({ id: 'm1', reactions }) as ChatMessage;

test('reactedMessage moves the viewer reaction and keeps counts sorted', () => {
  const start = message([
    { emoji: '👍', count: 2, mine: true },
    { emoji: '🔥', count: 1, mine: false },
  ]);
  assert.deepEqual(reactedMessage(start, '🔥').reactions, [
    { emoji: '🔥', count: 2, mine: true },
    { emoji: '👍', count: 1, mine: false },
  ]);
  assert.deepEqual(reactedMessage(start, '😂').reactions, [
    { emoji: '👍', count: 1, mine: false },
    { emoji: '🔥', count: 1, mine: false },
    { emoji: '😂', count: 1, mine: true },
  ]);
});

test('reactedMessage with null takes the reaction back and drops empty ones', () => {
  assert.deepEqual(
    reactedMessage(message([{ emoji: '👍', count: 1, mine: true }]), null).reactions,
    [],
  );
  assert.deepEqual(reactedMessage(message(null), '❤️').reactions, [
    { emoji: '❤️', count: 1, mine: true },
  ]);
});
