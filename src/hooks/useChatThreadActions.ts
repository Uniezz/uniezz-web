import { createContext, useContext } from 'react';

import type { ChatMessageView } from '@/@types';

export type ChatThreadActions = {
  /** Quotes the message in the composer. */
  reply: (message: ChatMessageView) => void;
  /** Puts my message's text in the composer to change it. */
  edit: (message: ChatMessageView) => void;
  /** Scrolls to a message, loading its history when it is not loaded yet. */
  openMessage: (messageId: string) => void;
};

/** What a message can ask of the open thread; a list without a thread leaves it out. */
export const ChatThreadActionsContext = createContext<ChatThreadActions | null>(null);

export const useChatThreadActions = () => useContext(ChatThreadActionsContext);
