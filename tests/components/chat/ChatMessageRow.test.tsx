import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { ChatMessageRow } from '../../../src/components/features/chat/ChatMessageRow';

test('a row is a list item and shows its footer only when given', () => {
  const row = (footer?: string) =>
    renderToStaticMarkup(
      <ChatMessageRow align="start" footer={footer}>
        Hi
      </ChatMessageRow>,
    );
  expect(row()).toContain('role="listitem"');
  expect(row()).not.toContain('data-slot="chat-message-footer"');
  expect(row('Seen')).toContain('data-slot="chat-message-footer"');
});
