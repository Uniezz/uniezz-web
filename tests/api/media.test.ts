import { expect, mock, test } from 'bun:test';

let request: { path: string; options?: unknown };
mock.module('../../src/api/client.ts', () => ({
  api: {
    POST: async (path: string, options?: unknown) => {
      request = { path, options };
      return {
        data: {
          mediaId: 'media-1',
          uploadUrl: 'https://upload.example/item',
          headers: { 'Content-Type': 'text/markdown' },
        },
      };
    },
  },
}));

const { uploadChatAttachment } = await import('../../src/api/media.ts');

test('uploadChatAttachment sends kind chat, resolved contentType, size, and fileName for chat files', async () => {
  const OriginalXHR = globalThis.XMLHttpRequest;
  class MockXHR {
    upload: {
      onprogress?: (event: { lengthComputable: boolean; loaded: number; total: number }) => void;
    } = {};
    status = 200;
    onload?: () => void;
    onerror?: () => void;
    open() {}
    setRequestHeader() {}
    send() {
      this.upload.onprogress?.({ lengthComputable: true, loaded: 5, total: 10 });
      this.onload?.();
    }
  }
  globalThis.XMLHttpRequest = MockXHR as unknown as typeof XMLHttpRequest;

  try {
    const progressValues: number[] = [];
    const file = new File(['# Notes'], 'Lecture 1.md', { type: '' });
    const mediaId = await uploadChatAttachment(file, (percent) => progressValues.push(percent));

    expect(mediaId).toBe('media-1');
    expect(progressValues).toEqual([50]);
    expect(request).toEqual({
      path: '/media/uploads',
      options: {
        body: {
          kind: 'chat',
          size: file.size,
          contentType: 'text/markdown',
          fileName: 'Lecture 1.md',
        },
      },
    });
  } finally {
    globalThis.XMLHttpRequest = OriginalXHR;
  }
});
