import assert from 'node:assert/strict';
import { test } from 'node:test';
import { highlightRuns, shortChatLink, splitChatText } from './chatText';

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

test('a long link is shown short, a short one whole', () => {
  assert.equal(shortChatLink('https://www.umcs.pl/en/'), 'umcs.pl/en/');
  assert.equal(
    shortChatLink('https://www.google.com/maps/place/Stokrotka/@51.2451639,22.5472106,463m/data'),
    'google.com/maps/place/Stokrotka/@51.2451…',
  );
});

test('highlightRuns marks every searched word, case and accents ignored', () => {
  assert.deepEqual(highlightRuns('Zażółć gęślą', ['zazolc']), [
    { value: 'Zażółć', marked: true },
    { value: ' gęślą', marked: false },
  ]);
  assert.deepEqual(highlightRuns('no match', ['xyz']), [{ value: 'no match', marked: false }]);
});
