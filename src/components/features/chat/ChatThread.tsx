import { useThreadSearch } from '@/hooks/useThreadSearch';
import { ChatHighlight } from './ChatMessageText';
import { ChatThreadSearch } from './ChatThreadSearch';
import { useEffect, useState } from 'react';

import type { ChatConversation } from '@/@types';
import { useMarkChatRead } from '@/hooks';
import { UIPanel } from '@/ui/components';
import { isChatRequestBlocking } from '@/utils';
import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';
import { ChatImagePreview, type ChatPreviewState } from './ChatImagePreview';
import { ChatMessageList } from './ChatMessageList';
import { ChatOfflineBanner } from './ChatOfflineBanner';
import { ChatRequestBar } from './ChatRequestBar';

export function ChatThread({
  conversation,
  onBack,
}: {
  conversation: ChatConversation;
  onBack: () => void;
}) {
  const search = useThreadSearch(conversation.id);
  const [preview, setPreview] = useState<ChatPreviewState | null>(null);
  const { mutate: markRead } = useMarkChatRead();
  const { id, unreadCount, lastReadSeq, lastSeq } = conversation;
  // Saved once, because opening the chat marks it as read. Each chat mounts its own thread.
  const [unreadAtOpen] = useState(() => ({ count: unreadCount, lastReadSeq }));
  // Opening a chat, or getting a new message in it, marks everything up to the newest as read.
  useEffect(() => {
    if (unreadCount > 0) markRead({ conversationId: id, seq: lastSeq });
  }, [id, unreadCount, lastSeq, markRead]);
  return (
    // On a phone, the thread covers the page and its bottom tabs, as a pushed screen does in the app.
    <UIPanel className="flex h-full min-h-0 flex-col p-0 max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:rounded-none max-lg:border-0 max-lg:bg-ink max-lg:pt-[env(safe-area-inset-top)] max-lg:pb-[env(safe-area-inset-bottom)] max-lg:before:hidden">
      <ChatHeader conversation={conversation} onBack={onBack} searchOpen={search.open}>
        <ChatThreadSearch search={search} />
      </ChatHeader>
      <ChatOfflineBanner />
      <ChatHighlight.Provider value={search.query}>
        <ChatMessageList
          target={search.target}
          conversationId={conversation.id}
          isGroup={conversation.kind === 'group'}
          unreadAtOpen={unreadAtOpen}
          onPreview={setPreview}
        />
      </ChatHighlight.Provider>
      {isChatRequestBlocking(conversation) ? (
        <div className="p-4">
          <ChatRequestBar conversation={conversation} onDeclined={onBack} />
        </div>
      ) : (
        <ChatComposer
          conversationId={conversation.id}
          onPreview={setPreview}
          onSend={search.leaveMatch}
        />
      )}
      <ChatImagePreview
        preview={preview}
        onIndexChange={(index) => setPreview((previous) => previous && { ...previous, index })}
        onClose={() => setPreview(null)}
      />
    </UIPanel>
  );
}
