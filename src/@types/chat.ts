import type { components } from './schema';

type Schemas = components['schemas'];

/** Chat types from the API. */
export type ChatStudent = Schemas['Student'];
export type ChatAttachment = Schemas['Attachment'];
export type ChatConversation = Schemas['Conversation'];
export type ChatMember = Schemas['Member'];
export type ChatMessage = Schemas['Message'];
export type ChatMessageKind = ChatMessage['kind'];
export type ChatConversationKind = ChatConversation['kind'];
export type ChatReactionEmoji = Schemas['ReactToChatMessageInputBody']['emoji'];
export type ChatReactionEntry = Schemas['Reaction'];

/** One page of a chat list. `nextCursor` is null on the last page. */
export type ChatPage<T> = { items: T[] | null; nextCursor: string | null };

/** A message as the UI holds it. `sending` exists only on the client, before the server answers. */
export type ChatMessageView = ChatMessage & { status?: 'sending' };

export type UpdateMyChatConversationInput = Schemas['UpdateMyChatConversationInputBody'];

export type SendChatMessageBody = Pick<
  Schemas['SendChatMessageInputBody'],
  'body' | 'attachmentIds' | 'replyToId' | 'forwardOfId'
>;

export type SendMessageInput = {
  conversationId: string;
  body?: string;
  attachmentIds?: string[];
  /** The message this one answers, shown as its quote while sending. */
  replyTo?: ChatMessage;
  /** A new UUID per send. It is the `Idempotency-Key`, and the server returns it as `clientId`. */
  clientId: string;
};

/** What was unread when the student opened the chat. */
export type ChatUnreadAtOpen = { count: number; lastReadSeq: number };

export type ChatSettings = Schemas['Settings'];
export type UpdateChatSettingsInput = Schemas['UpdateMyChatSettingsInputBody'];
export type WhoCanMessage = ChatSettings['whoCanMessage'];

/** An image of an unsent message, uploading as soon as it is picked. */
export type ChatDraftAttachment = {
  id: string;
  file: File;
  url: string;
  state: 'uploading' | 'done' | 'error';
  /** 0–100 while it uploads */
  progress?: number;
  mediaId?: string;
};
