import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitChatText } from './chatText';

test('plain text stays one part', () => {
  assert.deepEqual(splitChatText('hi there', []), [{ kind: 'text', value: 'hi there' }]);
  assert.deepEqual(splitChatText('', []), []);
});

test('a link leaves out the closing mark of the sentence', () => {
  assert.deepEqual(splitChatText('see https://uniezz.com/a?b=1.', []), [
    { kind: 'text', value: 'see ' },
    { kind: 'link', value: 'https://uniezz.com/a?b=1' },
    { kind: 'text', value: '.' },
  ]);
  assert.deepEqual(splitChatText('(http://x.pl)', []), [
    { kind: 'text', value: '(' },
    { kind: 'link', value: 'http://x.pl' },
    { kind: 'text', value: ')' },
  ]);
});

test('a mention is a member name after @', () => {
  const names = ['Anna Nowak', 'Anna Nowak-Kowalska', 'Jan Kowal'];
  assert.deepEqual(splitChatText('@Anna Nowak-Kowalska, hi @Jan Kowal!', names), [
    { kind: 'mention', value: '@Anna Nowak-Kowalska' },
    { kind: 'text', value: ', hi ' },
    { kind: 'mention', value: '@Jan Kowal' },
    { kind: 'text', value: '!' },
  ]);
  assert.deepEqual(splitChatText('mail@Jan Kowal @Jan Kowalski @Kasia', names), [
    { kind: 'text', value: 'mail@Jan Kowal @Jan Kowalski @Kasia' },
  ]);
});
