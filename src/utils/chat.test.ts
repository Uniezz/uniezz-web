import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TFunction } from 'i18next';
import type { ChatAttachment, ChatEvent, ChatMessage, ChatPoll } from '@/@types';
import {
  answeredEvent,
  chatMessageBodyVisible,
  chatMessageText,
  chatReturnPathMatchesConversation,
  DRAFT_CHAT_ID,
  isChatAttachmentImage,
  isPhotoOnlyChatMessage,
  votedPoll,
} from './chat';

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

test('chatReturnPathMatchesConversation reads chat return paths', () => {
  const id = '11111111-1111-4111-8111-111111111111';
  const from = `/chat?conversationId=${id}`;
  assert.equal(chatReturnPathMatchesConversation(from, id), true);
  assert.equal(chatReturnPathMatchesConversation(from, 'other'), false);
  const draftFrom = `/chat?conversationId=${DRAFT_CHAT_ID}&userId=u1`;
  assert.equal(chatReturnPathMatchesConversation(draftFrom, DRAFT_CHAT_ID, 'u1'), true);
});

test('isChatAttachmentImage distinguishes images from other chat files', () => {
  assert.equal(isChatAttachmentImage({ contentType: 'image/jpeg' }), true);
  assert.equal(isChatAttachmentImage({ contentType: 'image/webp' }), true);
  assert.equal(isChatAttachmentImage({ contentType: 'application/pdf' }), false);
  assert.equal(isChatAttachmentImage({ contentType: 'text/plain' }), false);
});

test('isPhotoOnlyChatMessage is false when any non-image attachment is present', () => {
  const image = { mediaId: '1', contentType: 'image/png' } as ChatAttachment;
  const pdf = {
    mediaId: '2',
    contentType: 'application/pdf',
    fileName: 'notes.pdf',
  } as ChatAttachment;
  const base = { body: null, deletedAt: null } as ChatMessage;

  assert.equal(isPhotoOnlyChatMessage({ ...base, attachments: [image] }, 1), true);
  assert.equal(isPhotoOnlyChatMessage({ ...base, attachments: [pdf] }, 0), false);
  assert.equal(isPhotoOnlyChatMessage({ ...base, attachments: [image, pdf] }, 1), false);
});

test('chatMessageText formats previews for photos, single files, multiple files, and mixed attachments', () => {
  const t = ((key: string) => key) as unknown as TFunction;
  const image = { mediaId: '1', contentType: 'image/jpeg', fileName: null } as ChatAttachment;
  const pdf = {
    mediaId: '2',
    contentType: 'application/pdf',
    fileName: 'Lecture 3.pdf',
  } as ChatAttachment;
  const zip = {
    mediaId: '3',
    contentType: 'application/zip',
    fileName: 'notes.zip',
  } as ChatAttachment;
  const base = { kind: 'text', body: null, deletedAt: null } as ChatMessage;

  assert.equal(chatMessageText({ ...base, attachments: [image] }, t), 'chat.photo');
  assert.equal(chatMessageText({ ...base, attachments: [pdf] }, t), 'Lecture 3.pdf');
  assert.equal(chatMessageText({ ...base, attachments: [pdf, zip] }, t), 'chat.file');
  assert.equal(chatMessageText({ ...base, attachments: [image, pdf] }, t), 'chat.attachment');
  assert.equal(
    chatMessageText({ ...base, body: 'See attached', attachments: [pdf] }, t),
    'See attached',
  );
});
