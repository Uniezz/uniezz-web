import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findMentionQuery, insertMention, matchesMention } from './chatMentions';

test('a mention starts with @ at the start or after a space', () => {
  assert.deepEqual(findMentionQuery('@ka', 3), { start: 0, end: 3, query: 'ka' });
  assert.deepEqual(findMentionQuery('hi @', 4), { start: 3, end: 4, query: '' });
  assert.deepEqual(findMentionQuery('hi @ka there', 6), { start: 3, end: 6, query: 'ka' });
  assert.equal(findMentionQuery('mail@ka', 7), null);
  assert.equal(findMentionQuery('@ka ', 4), null);
  assert.equal(findMentionQuery('hi', 2), null);
});

test('a picked mention replaces the typed word', () => {
  const query = { start: 3, end: 6, query: 'ka' };
  assert.deepEqual(insertMention('hi @ka', query, 'Kasia Nowak'), {
    text: 'hi @Kasia Nowak ',
    caret: 16,
  });
  assert.deepEqual(insertMention('hi @ka there', query, 'Kasia Nowak'), {
    text: 'hi @Kasia Nowak there',
    caret: 15,
  });
});

test('a query matches the first or last name', () => {
  assert.equal(matchesMention('Kasia Nowak', 'NO'), true);
  assert.equal(matchesMention('Kasia Nowak', ''), true);
  assert.equal(matchesMention('Kasia Nowak', 'wak'), false);
});
