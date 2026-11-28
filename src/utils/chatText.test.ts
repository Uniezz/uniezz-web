import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitChatText } from './chatText';

test('plain text stays one part', () => {
  assert.deepEqual(splitChatText('hi there'), [{ kind: 'text', value: 'hi there' }]);
  assert.deepEqual(splitChatText(''), []);
});

test('a link leaves out the closing mark of the sentence', () => {
  assert.deepEqual(splitChatText('see https://uniezz.com/a?b=1.'), [
    { kind: 'text', value: 'see ' },
    { kind: 'link', value: 'https://uniezz.com/a?b=1' },
    { kind: 'text', value: '.' },
  ]);
  assert.deepEqual(splitChatText('(http://x.pl)'), [
    { kind: 'text', value: '(' },
    { kind: 'link', value: 'http://x.pl' },
    { kind: 'text', value: ')' },
  ]);
});
