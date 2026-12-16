import { expect, test } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  ChatMessageBubble,
  type ChatMessageBubbleProps,
} from '../../../src/components/features/chat/ChatMessageBubble';
import { createPendingMessage } from '../../../src/utils/chatMessages';

const pending = createPendingMessage(
  { conversationId: 'c1', body: 'Hello', clientId: 'k1' },
  {
    id: 'u1',
    firstName: 'Anna',
    lastName: 'Nowak',
    avatarUrl: '/anna.png',
    universityId: 'umcs',
  },
);
// the sender link needs a router to build its href
const router = createRouter({
  routeTree: createRootRoute(),
  history: createMemoryHistory(),
});
// the message menu reads the chat cache
const queryClient = new QueryClient();
const render = (props: Partial<ChatMessageBubbleProps> = {}) =>
  renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <RouterContextProvider router={router}>
        <ChatMessageBubble
          message={pending}
          outgoing={false}
          position="single"
          isGroup={false}
          onPreview={() => {}}
          onReport={() => {}}
          onDelete={() => {}}
          {...props}
        />
      </RouterContextProvider>
    </QueryClientProvider>,
  );

test('only the last bubble of a run has the tail, and in a group the avatar', () => {
  for (const position of ['single', 'last'] as const) {
    expect(render({ position, isGroup: true })).toContain('/anna.png');
    expect(render({ position })).toContain('rounded-bl-[6px]');
  }
  for (const position of ['first', 'middle'] as const) {
    expect(render({ position, isGroup: true })).not.toContain('/anna.png');
    expect(render({ position })).not.toContain('rounded-bl-[6px]');
  }
  // a direct chat names nobody: the header already shows the other student
  expect(render({ position: 'single' })).not.toContain('/anna.png');
});

test('only own messages show the status', () => {
  expect(render({ outgoing: true })).toContain('lucide-clock');
  expect(render({ outgoing: true, message: { ...pending, status: undefined } })).toContain(
    'lucide-check',
  );
  expect(render()).not.toContain('lucide-c');
});

test('own messages have no avatar', () => {
  expect(render({ outgoing: true })).not.toContain('/anna.png');
});

test('a sent message has a menu, and a sending one does not', () => {
  const hasMenu = (props: Partial<ChatMessageBubbleProps>) =>
    render(props).includes('popover="auto"');
  expect(hasMenu({ message: { ...pending, status: undefined } })).toBe(true);
  expect(hasMenu({})).toBe(false);
});

test('a deleted message shows a marker without time, status, tail and menu', () => {
  const html = render({
    outgoing: true,
    message: { ...pending, status: undefined, body: null, deletedAt: '2026-11-25T10:00:00Z' },
  });
  expect(html).toContain('lucide-ban');
  expect(html).not.toContain('chat-bubble-meta');
  expect(html).not.toContain('rounded-br-[6px]');
  expect(html).not.toContain('popover="auto"');
});

test('a group names the sender under the last incoming bubble of a run', () => {
  const hasPhoneSender = (props: Partial<ChatMessageBubbleProps>) =>
    render(props).includes('Open message sender profile');
  expect(hasPhoneSender({ isGroup: true, position: 'last' })).toBe(true);
  expect(hasPhoneSender({ isGroup: true, position: 'single' })).toBe(true);
  expect(hasPhoneSender({ isGroup: true, position: 'first' })).toBe(false);
  expect(hasPhoneSender({ isGroup: true, outgoing: true })).toBe(false);
  expect(hasPhoneSender({ isGroup: false })).toBe(false);
});

test('renders non-image file attachments as downloadable chips without photo-only mode', () => {
  const pdf = {
    mediaId: 'f1',
    contentType: 'application/pdf',
    fileName: 'Lecture 3.pdf',
    size: 2048,
    url: 'https://cdn.example/lecture.pdf',
    expiresAt: '2026-12-31T00:00:00Z',
  };
  const image = {
    mediaId: 'i1',
    contentType: 'image/png',
    fileName: null,
    size: 1024,
    url: 'https://cdn.example/photo.png',
    expiresAt: '2026-12-31T00:00:00Z',
  };

  const fileOnlyHtml = render({
    outgoing: true,
    message: { ...pending, status: undefined, body: null, attachments: [pdf] },
  });
  expect(fileOnlyHtml).toContain('href="https://cdn.example/lecture.pdf"');
  expect(fileOnlyHtml).toContain('download="Lecture 3.pdf"');
  expect(fileOnlyHtml).toContain('Lecture 3.pdf');
  expect(fileOnlyHtml).toContain('2 KB');
  expect(fileOnlyHtml).toContain('text-white-80');
  expect(fileOnlyHtml).not.toContain('!p-0');
  expect(fileOnlyHtml).not.toContain('<img');

  const mixedHtml = render({
    outgoing: false,
    message: { ...pending, status: undefined, body: null, attachments: [image, pdf] },
  });
  expect(mixedHtml).toContain('https://cdn.example/photo.png');
  expect(mixedHtml).toContain('https://cdn.example/lecture.pdf');
  expect(mixedHtml).toContain('text-secondary');
  expect(mixedHtml).not.toContain('!p-0');
});
