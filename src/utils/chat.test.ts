import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatEvent, ChatPoll } from '@/@types';
import type { ChatMessage } from '@/@types';
import { answeredEvent, chatMessageBodyVisible, votedPoll } from './chat';

test('votedPoll moves the viewer’s votes and counts them once', () => {
  const poll = {
    myVote: [1],
    totalVoters: 2,
    options: [
      { id: 1, text: 'a', votes: 2 },
      { id: 2, text: 'b', votes: 0 },
    ],
  } as ChatPoll;
  const changed = votedPoll(poll, [2]);
  assert.deepEqual([changed.totalVoters, changed.options!.map(({ votes }) => votes)], [2, [1, 1]]);
  const taken = votedPoll(poll, []);
  assert.deepEqual([taken.totalVoters, taken.options!.map(({ votes }) => votes)], [1, [1, 0]]);
});

test('chatMessageBodyVisible hides body text when a poll card is shown', () => {
  const poll = { question: 'Q' } as ChatPoll;
  assert.equal(chatMessageBodyVisible({ body: 'Q', poll } as ChatMessage), false);
  assert.equal(chatMessageBodyVisible({ body: 'hello' } as ChatMessage), true);
});

test('answeredEvent moves the viewer’s answer between the counts', () => {
  const event = { myAnswer: 'maybe', going: 1, maybe: 1, no: 0 } as ChatEvent;
  assert.deepEqual(answeredEvent(event, 'going'), {
    ...event,
    myAnswer: 'going',
    going: 2,
    maybe: 0,
  });
  assert.deepEqual(answeredEvent(event, null), { ...event, myAnswer: null, maybe: 0 });
});
