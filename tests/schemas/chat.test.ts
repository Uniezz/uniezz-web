import { expect, test } from 'bun:test';
import {
  chatAttachmentSchema,
  groupSchema,
  MAX_CHAT_FILE_BYTES,
  MAX_CHAT_IMAGE_BYTES,
  messageSchema,
  resolveChatFileContentType,
  textFormSchema,
} from '../../src/schemas';

test('messages trim content and reject blank or oversized messages', () => {
  expect(messageSchema.parse(' Hello ')).toBe('Hello');
  expect(messageSchema.safeParse(' \n ').success).toBe(false);
  expect(messageSchema.safeParse('a'.repeat(4001)).success).toBe(false);
});

test('groups require a name and at least two distinct other students', () => {
  expect(groupSchema.parse({ name: ' Maths ', members: ['Kateryna', 'Taras'] }).name).toBe('Maths');
  for (const data of [
    { name: ' ', members: ['a', 'b'] },
    { name: 'Maths', members: ['a'] },
    { name: 'Maths', members: ['a', 'a'] },
  ])
    expect(groupSchema.safeParse(data).success).toBe(false);
});

test('the message form returns trimmed text and rejects an empty send', () => {
  expect(textFormSchema.parse({ text: ' Hello ' })).toEqual({ text: 'Hello' });
  expect(textFormSchema.safeParse({ text: ' \n ' }).success).toBe(false);
});

test('chatAttachmentSchema accepts supported images and document formats within limits', () => {
  const validFiles = [
    new File(['img'], 'photo.jpg', { type: 'image/jpeg' }),
    new File(['pdf'], 'notes.pdf', { type: 'application/pdf' }),
    new File(['doc'], 'essay.doc', { type: 'application/msword' }),
    new File(['docx'], 'essay.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }),
    new File(['xls'], 'grades.xls', { type: 'application/vnd.ms-excel' }),
    new File(['xlsx'], 'grades.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    new File(['ppt'], 'slides.ppt', { type: 'application/vnd.ms-powerpoint' }),
    new File(['pptx'], 'slides.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    }),
    new File(['txt'], 'readme.txt', { type: 'text/plain' }),
    new File(['# Hi'], 'notes.md', { type: 'text/markdown' }),
    new File(['# Hi'], 'notes.md', { type: '' }),
    new File(['zip'], 'archive.zip', { type: 'application/zip' }),
    new File(['zip'], 'archive.zip', { type: 'application/x-zip-compressed' }),
  ];

  for (const file of validFiles) {
    expect(chatAttachmentSchema.safeParse(file).success).toBe(true);
  }
  expect(resolveChatFileContentType(new File(['# Hi'], 'notes.md', { type: '' }))).toBe(
    'text/markdown',
  );
  expect(
    resolveChatFileContentType(
      new File(['zip'], 'archive.zip', { type: 'application/x-zip-compressed' }),
    ),
  ).toBe('application/zip');
});

test('chatAttachmentSchema rejects unsupported types, empty files, oversized files, and long names', () => {
  expect(
    chatAttachmentSchema.safeParse(new File([''], 'empty.pdf', { type: 'application/pdf' }))
      .success,
  ).toBe(false);
  expect(
    chatAttachmentSchema.safeParse(
      new File(['bin'], 'app.exe', { type: 'application/x-msdownload' }),
    ).success,
  ).toBe(false);
  expect(
    chatAttachmentSchema.safeParse(new File(['gif'], 'anim.gif', { type: 'image/gif' })).success,
  ).toBe(false);

  const pdfAtLimit = new File(['x'], 'exact.pdf', { type: 'application/pdf' });
  Object.defineProperty(pdfAtLimit, 'size', { value: MAX_CHAT_FILE_BYTES });
  expect(chatAttachmentSchema.safeParse(pdfAtLimit).success).toBe(true);

  const imgAtLimit = new File(['x'], 'exact.jpg', { type: 'image/jpeg' });
  Object.defineProperty(imgAtLimit, 'size', { value: MAX_CHAT_IMAGE_BYTES });
  expect(chatAttachmentSchema.safeParse(imgAtLimit).success).toBe(true);

  const overFileLimit = { size: MAX_CHAT_FILE_BYTES + 1 };
  const pdf = new File(['x'], 'big.pdf', { type: 'application/pdf' });
  Object.defineProperty(pdf, 'size', { value: overFileLimit.size });
  expect(chatAttachmentSchema.safeParse(pdf).success).toBe(false);

  const img = new File(['x'], 'big.jpg', { type: 'image/jpeg' });
  Object.defineProperty(img, 'size', { value: MAX_CHAT_IMAGE_BYTES + 1 });
  expect(chatAttachmentSchema.safeParse(img).success).toBe(false);

  const longName = `${'a'.repeat(252)}.pdf`;
  expect(
    chatAttachmentSchema.safeParse(new File(['pdf'], longName, { type: 'application/pdf' }))
      .success,
  ).toBe(false);
});
