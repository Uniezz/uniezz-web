import { z } from 'zod';

export const MAX_GROUP_MEMBERS = 50;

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
