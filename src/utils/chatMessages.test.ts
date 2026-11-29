import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessageView } from '@/@types';
import { type ChatMessagePages, keepLivePhotoUrls } from './chatMessages';

const NOW = Date.parse('2026-01-01T00:00:00Z');
const pages = (url: string, expiresAt: string): ChatMessagePages => ({
  pageParams: [undefined],
  pages: [
    {
      items: [{ id: 'm1', attachments: [{ mediaId: 'p1', url, expiresAt }] } as ChatMessageView],
      nextCursor: null,
    } as ChatMessagePages['pages'][number],
  ],
});
const urlOf = (data: ChatMessagePages) => data.pages[0].items?.[0].attachments?.[0].url;

test('keepLivePhotoUrls keeps a cached URL that is still valid', () => {
  const kept = keepLivePhotoUrls(
    pages('old', '2026-01-01T00:10:00Z'),
    pages('new', '2026-01-01T00:20:00Z'),
    NOW,
  );
  assert.equal(urlOf(kept), 'old');
});

test('keepLivePhotoUrls takes the fresh URL when the cached one is about to expire', () => {
  const fresh = keepLivePhotoUrls(
    pages('old', '2026-01-01T00:00:30Z'),
    pages('new', '2026-01-01T00:20:00Z'),
    NOW,
  );
  assert.equal(urlOf(fresh), 'new');
});
