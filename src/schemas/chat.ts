import { z } from 'zod';

export const groupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  members: z
    .array(z.string())
    .min(2)
    .refine((members) => new Set(members).size === members.length),
});

export type GroupSchema = z.infer<typeof groupSchema>;

const MB = 1024 * 1024;
export const MAX_CHAT_ATTACHMENTS = 5;

const chatImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export const chatAttachmentAccept = chatImageTypes.join(',');

export const isChatImage = (file: { type: string }) => chatImageTypes.includes(file.type);

// The chat backend accepts images only, up to 10 MB each; a bigger photo is compressed before upload.
export const chatAttachmentSchema = z
  .instanceof(File)
  .refine(isChatImage)
  .refine((file) => file.size > 0 && file.size <= 25 * MB);

/** Renaming a group in its settings, as the app's renameGroupSchema. */
export const renameGroupSchema = z.object({ groupName: z.string().trim().min(1).max(80) });
export type RenameGroupSchema = z.infer<typeof renameGroupSchema>;

/** Adding people to an existing group: no name, at least one person. */
export const addGroupMembersSchema = z.object({
  name: z.string(),
  members: z.array(z.string()).min(1),
});

const conversationEventData = z.object({ conversationId: z.string() });

/**
 * One event of GET /chat/stream. Only the fields the app reads are checked; an event the app does not
 * know fails to parse and is skipped.
 */
export const chatStreamEventSchema = z.discriminatedUnion('event', [
  z.object({ event: z.literal('ready') }),
  z.object({
    event: z.literal('message.created'),
    // the new message; its sender stops typing
    data: conversationEventData.extend({
      changeSeq: z.number().optional(),
      message: z
        .object({
          id: z.string(),
          seq: z.number(),
          changeSeq: z.number(),
          sender: z.object({ id: z.string().nullable().optional() }).optional(),
        })
        .loose()
        .optional(),
    }),
  }),
  z.object({
    event: z.enum(['message.updated', 'conversation.updated']),
    data: conversationEventData,
  }),
  z.object({
    event: z.literal('typing'),
    data: conversationEventData.extend({ userId: z.string() }),
  }),
  z.object({
    event: z.literal('presence.updated'),
    data: z.object({
      userId: z.string(),
      online: z.boolean(),
      lastSeenAt: z.string().nullable().optional(),
    }),
  }),
  z.object({ event: z.literal('conversation.removed'), data: conversationEventData }),
  z.object({
    event: z.literal('read.updated'),
    data: conversationEventData.extend({ userId: z.string(), lastReadSeq: z.number() }),
  }),
  // the server is restarting and says when to come back
  z.object({ event: z.literal('reconnect'), data: z.object({ afterMs: z.number() }) }),
  z.object({ event: z.literal('auth_expired') }),
]);
export type ChatStreamEvent = z.infer<typeof chatStreamEventSchema>;

/** The stream's event names, each listened to on the EventSource. */
export const CHAT_STREAM_EVENTS: ChatStreamEvent['event'][] = [
  'ready',
  'message.created',
  'message.updated',
  'conversation.updated',
  'conversation.removed',
  'read.updated',
  'typing',
  'presence.updated',
  'reconnect',
  'auth_expired',
];

/** A new poll, as the app's pollSchema; messages are translation keys. */
export const pollSchema = z.object({
  question: z.string().trim().min(1, 'app.required').max(300, 'chat.pollTooLong'),
  options: z
    .array(
      z.object({ text: z.string().trim().min(1, 'app.required').max(100, 'chat.pollTooLong') }),
    )
    .min(2)
    .max(10),
  multipleChoice: z.boolean(),
  anonymous: z.boolean(),
});
export type PollSchema = z.infer<typeof pollSchema>;

/** A new group event; `startsAt` is a datetime-local value, which must be in the future. */
export const eventSchema = z.object({
  title: z.string().trim().min(1, 'app.required').max(100, 'chat.pollTooLong'),
  startsAt: z
    .string()
    .min(1, 'app.required')
    .refine((value) => Date.parse(value) > Date.now(), 'chat.eventInPast'),
  place: z.string().trim().max(100, 'chat.pollTooLong'),
});
export type EventSchema = z.infer<typeof eventSchema>;
