import { useThreadSearch } from '@/hooks/useThreadSearch';
import { ChatHighlight } from './ChatMessageText';
import { ChatThreadSearch } from './ChatThreadSearch';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChatConversation, ChatMessageView } from '@/@types';
import { ChatThreadActionsContext, useMarkChatRead } from '@/hooks';
import { UIButton, UIPanel } from '@/ui/components';
import { chatAvatar, chatTitle, isChatRequestBlocking } from '@/utils';
import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';
import { ChatImagePreview, type ChatPreviewState } from './ChatImagePreview';
import { ChatMessageList } from './ChatMessageList';
import { ChatOfflineBanner } from './ChatOfflineBanner';
import { ChatRequestBar } from './ChatRequestBar';
import { ChatStatus } from './ChatStatus';

export function ChatThread({
  conversation,
  onBack,
}: {
  conversation: ChatConversation;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const chatHref = useLocation({ select: (location) => location.href });
  const search = useThreadSearch(conversation.id);
  const searchButton = useRef<HTMLButtonElement>(null);
  const focusSearchButton = () => searchButton.current?.focus();
  const [preview, setPreview] = useState<ChatPreviewState | null>(null);
  const [reply, setReply] = useState<ChatMessageView | null>(null);
  const [editing, setEditing] = useState<ChatMessageView | null>(null);
  // a quote's message to scroll to; `jumps` counts clicks, so the same quote scrolls back again
  const [quote, setQuote] = useState<{ id: string; jumps: number }>();
  const threadActions = {
    // a reply and an edit share the composer: starting one ends the other
    reply: (message: ChatMessageView) => {
      setEditing(null);
      setReply(message);
    },
    edit: (message: ChatMessageView) => {
      setReply(null);
      setEditing(message);
    },
    openMessage: (messageId: string) => {
      search.selectQuery('');
      setQuote({ id: messageId, jumps: (quote?.jumps ?? 0) + 1 });
    },
  };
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
      {/* the open search floats under the header, over the messages */}
      <div className="relative">
        <ChatHeader
          title={chatTitle(conversation, t('app.accountDeleted'))}
          roles={conversation.peer?.roles}
          avatarUrl={chatAvatar(conversation)}
          onBack={onBack}
          onOpenProfile={
            conversation.kind === 'direct' && conversation.peer?.id
              ? () =>
                  void navigate({
                    to: '/connections/students/$profileId',
                    params: { profileId: conversation.peer!.id! },
                    search: { studentSearch: undefined, from: chatHref },
                  })
              : undefined
          }
          status={<ChatStatus conversation={conversation} />}
        >
          <UIButton
            ref={searchButton}
            size="icon"
            bg="transparent"
            className="ml-auto"
            aria-label={t('chat.threadSearch')}
            aria-expanded={search.open}
            onClick={search.toggle}
          >
            <Search size={18} />
          </UIButton>
        </ChatHeader>
        {search.open && (
          <div className="absolute inset-x-3 top-full z-20 rounded-2xl border border-white-10 bg-surface-60 p-2 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-[48px]">
            <ChatThreadSearch search={search} onClose={focusSearchButton} />
          </div>
        )}
      </div>
      <ChatOfflineBanner />
      <div className="grid min-h-0 min-w-0 flex-1 grid-rows-[minmax(0,1fr)_auto] overflow-hidden">
        <div className="min-h-0 overflow-hidden">
          <ChatHighlight.Provider value={search.query}>
            <ChatThreadActionsContext.Provider value={threadActions}>
              <ChatMessageList
                target={search.query ? search.target : quote?.id}
                jump={search.jump + (quote?.jumps ?? 0)}
                conversationId={conversation.id}
                clearedSeq={conversation.clearedSeq}
                peerLastReadSeq={conversation.peerLastReadSeq}
                isGroup={conversation.kind === 'group'}
                unreadAtOpen={unreadAtOpen}
                onPreview={setPreview}
              />
            </ChatThreadActionsContext.Provider>
          </ChatHighlight.Provider>
        </div>
        {isChatRequestBlocking(conversation) ? (
          <div className="p-4">
            <ChatRequestBar conversation={conversation} onDeclined={onBack} />
          </div>
        ) : (
          <ChatComposer
            conversationId={conversation.id}
            isGroup={conversation.kind === 'group'}
            onPreview={setPreview}
            onSend={() => {
              search.leaveMatch();
              setQuote(undefined);
            }}
            reply={reply}
            onReplyChange={setReply}
            editing={editing}
            onEditingChange={setEditing}
          />
        )}
      </div>
      <ChatImagePreview
        preview={preview}
        onIndexChange={(index) => setPreview((previous) => previous && { ...previous, index })}
        onClose={() => setPreview(null)}
      />
    </UIPanel>
  );
}
