import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Search } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso';

import { useThreadSearch } from '@/hooks/useThreadSearch';
import { ChatHighlight } from './ChatMessageText';
import { ChatThreadSearch } from './ChatThreadSearch';
import type { ChatConversation, ChatMessageView } from '@/@types';
import {
  ChatThreadActionsContext,
  useChatMembers,
  useChatMessageList,
  useDeleteChatMessage,
  useEditMessage,
  useSendChatTyping,
  useMarkChatRead,
  useMyProfile,
  usePublicProfile,
  useRefreshChatPhotos,
  useSendChatRequest,
  useSendDraft,
} from '@/hooks';
import {
  UIAvatar,
  UIButton,
  UIEmpty,
  UIQueryError,
  UISearchOverlay,
  UIStaffName,
} from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import {
  apiErrorKey,
  authorName,
  chatMessageText,
  CHAT_MESSAGE_MAX_LENGTH,
  CHAT_SKELETON_BUBBLES,
  chatTitle,
  getChatDraft,
  isChatRequestBlocking,
  isOwnMessage,
  isThreadSearchValid,
  LATEST_MESSAGE,
  messageKey,
  setChatDraft,
  toast,
  staffLabel,
  NO_UNREAD,
  chatRequestDraftKey,
} from '@/utils';
import { ChatComposerBar } from './ChatComposerBar';
import { ChatConfirm } from './ChatConfirm';
import { ChatImagePreview, type ChatPreviewState } from './ChatImagePreview';
import { ChatRequestBar } from './ChatRequestBar';
import { ChatStatus } from './ChatStatus';
import { Message } from './Message';
import { MessageComposer } from './MessageComposer';

type ComposerValues = { text: string };

// the space under the newest message, so it clears the composer floating over the list
const threadComponents = {
  ...listComponents,
  Footer: () => <div className="h-(--composer-space)" />,
};

/**
 * Phone-only: the mobile app's conversation screen. Without a conversation, a draft for `userId`: the
 * first message goes out as a message request, then the screen becomes that conversation.
 */
export function ConversationScreen({
  conversation,
  userId,
  isError,
  onRetry,
  onBack,
  onCreated,
}: {
  conversation: ChatConversation | undefined;
  userId?: string;
  isError: boolean;
  onRetry: () => void;
  onBack: () => void;
  onCreated: (conversationId: string) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isDraft = Boolean(userId) && !conversation;
  const { data: me } = useMyProfile();
  const { data: student } = usePublicProfile(userId ?? '', isDraft);
  const id = conversation?.id ?? '';
  const search = useThreadSearch(id);
  // as the app's search: the text is typed in an overlay above the keyboard; the bar under the header
  // then steps through the matches
  const [isSearchTyping, setIsSearchTyping] = useState(false);
  const [searchText, setSearchText] = useState('');
  const handleSearchOpen = () => setIsSearchTyping(true);
  const handleSearchSubmit = () => {
    if (!isThreadSearchValid(searchText)) {
      toast.error(t('chat.searchRules'));
      return;
    }
    search.selectQuery(searchText.trim());
  };
  // closing the overlay keeps the matches; the bar's X clears them
  const handleSearchClose = () => setIsSearchTyping(false);
  const isGroup = conversation?.kind === 'group';
  const { data: memberPage } = useChatMembers(id, isGroup);
  const names = new Map(
    (memberPage?.items ?? []).flatMap(({ student: member }) =>
      member.id ? [[member.id, authorName(member) || t('apiState.student')] as const] : [],
    ),
  );
  const list = useRef<VirtuosoHandle>(null);
  const [preview, setPreview] = useState<ChatPreviewState | null>(null);
  const [deleting, setDeleting] = useState<ChatMessageView | null>(null);
  const [reply, setReply] = useState<ChatMessageView | null>(null);
  const [editing, setEditing] = useState<ChatMessageView | null>(null);
  const { mutate: editMessage, isPending: isEditing } = useEditMessage();
  const sendTyping = useSendChatTyping(id);
  // a quote's message to scroll to; `jumps` counts taps, so the same quote scrolls back again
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
  const target = search.query ? search.target : quote?.id;
  // as in the app, the message jumped to lights up once per jump, not again when it scrolls back in
  const flashKey = `${target}:${search.jump + (quote?.jumps ?? 0)}`;
  const [flashedKey, setFlashedKey] = useState<string>();
  const [composerHeight, setComposerHeight] = useState(0);
  const [composer, setComposer] = useState<HTMLDivElement | null>(null);
  const { mutate: markRead } = useMarkChatRead();
  const { mutate: deleteMessage, isPending: isDeleting } = useDeleteChatMessage(id);
  const refreshPhotos = useRefreshChatPhotos();
  const {
    messages,
    firstItemIndex,
    aroundId,
    targetIndex,
    missingTarget,
    isError: historyError,
    refetch: retryHistory,
    isPending,
    isLoaded,
    loadOlderMessages,
    followNewMessages,
  } = useChatMessageList(id, NO_UNREAD, {
    withSystem: true,
    target,
    clearedSeq: conversation?.clearedSeq,
  });
  // "Read" goes under my newest message once the other student of a direct chat has read it
  const peerReadSeq = conversation?.peerLastReadSeq ?? null;
  const readMessageId = (() => {
    if (peerReadSeq === null) return undefined;
    const newestMine = [...messages]
      .reverse()
      .find(
        (message) =>
          isOwnMessage(message, me?.id) && !message.deletedAt && message.status !== 'sending',
      );
    return newestMine && newestMine.seq <= peerReadSeq ? newestMine.id : undefined;
  })();
  // A match in the loaded history scrolls into view, without remounting the list.
  useEffect(() => {
    if (target && targetIndex >= 0)
      list.current?.scrollToIndex({ index: targetIndex, align: 'center' });
  }, [target, targetIndex, search.jump, quote?.jumps]);
  const draftKey = isDraft && userId ? chatRequestDraftKey(userId) : id;
  const { control, setValue, reset, getValues } = useForm<ComposerValues>({
    defaultValues: { text: getChatDraft(draftKey) },
  });
  const text = useWatch({ control, name: 'text' });
  const { attachments, isReady, add, remove, retry, send } = useSendDraft(id, {
    get: () => getValues('text'),
    set: (next) => reset({ text: next }),
  });
  const isValid =
    (text.trim().length > 0 || attachments.length > 0) &&
    (isDraft ? [...text.trim()].length : text.length) <= CHAT_MESSAGE_MAX_LENGTH &&
    // an image still uploading, or failed, keeps the message here
    isReady;
  const isRequestBlocking = conversation ? isChatRequestBlocking(conversation) : false;

  // an open thread is read up to its newest message, on entering and as each new one arrives
  const lastSeq = conversation?.lastSeq ?? 0;
  const isBehind = conversation ? conversation.lastReadSeq < lastSeq : false;
  useEffect(() => {
    if (isBehind) markRead({ conversationId: id, seq: lastSeq });
  }, [id, lastSeq, isBehind, markRead]);

  // the thread leaves room under its newest message for the composer floating over it
  useEffect(() => {
    if (!composer) return;
    const observer = new ResizeObserver(([entry]) =>
      setComposerHeight(entry?.borderBoxSize[0]?.blockSize ?? composer.offsetHeight),
    );
    observer.observe(composer);
    return () => observer.disconnect();
  }, [composer]);

  const title = conversation
    ? chatTitle(conversation, t('app.accountDeleted'))
    : authorName(student) || t('apiState.student');
  const {
    sendRequest,
    isPending: isCreatingRequest,
    isUnavailable: draftUnavailable,
  } = useSendChatRequest(userId ?? '', title, onCreated);
  const avatar = conversation?.peer?.avatarUrl ?? student?.avatarUrl ?? '/app/avatar.png';
  const peerRoles = conversation ? conversation.peer?.roles : student?.roles;

  // a group opens its members and settings; a direct chat opens the other student's profile
  const handleHeaderClick = () => {
    if (conversation?.kind === 'group') {
      void navigate({ to: '/chat/group/$conversationId', params: { conversationId: id } });
      return;
    }
    const peerId = conversation?.peer?.id ?? userId;
    if (!peerId) return;
    if (peerId === me?.id) void navigate({ to: '/profile' });
    else
      void navigate({
        to: '/connections/students/$profileId',
        params: { profileId: peerId },
        search: { studentSearch: undefined },
      });
  };

  // Editing borrows the field, and the draft comes back when it ends.
  useEffect(() => {
    reset({ text: editing ? (editing.body ?? '') : getChatDraft(draftKey) });
  }, [editing, draftKey, reset]);

  const handleSend = async () => {
    if (editing) {
      const body = getValues('text').trim();
      if (body === editing.body?.trim()) setEditing(null);
      else
        editMessage(
          { id: editing.id, conversationId: editing.conversationId, body },
          { onSuccess: () => setEditing(null) },
        );
      return;
    }
    if (isDraft) {
      if (await sendRequest(getValues('text'))) reset({ text: '' });
      return;
    }
    search.leaveMatch();
    setQuote(undefined);
    const quoted = reply ?? undefined;
    setReply(null);
    send(getValues('text').trim(), quoted, () => setReply(quoted ?? null));
  };

  const handleDeleteConfirm = () => {
    if (!deleting) return;
    deleteMessage(deleting.id, {
      onSuccess: () => setDeleting(null),
      onError: (error) => toast.error(t(apiErrorKey(error))),
    });
  };
  const handleDeleteOpenChange = (open: boolean) => {
    if (!open) setDeleting(null);
  };
  const handlePhotoError = (message: ChatMessageView) =>
    void refreshPhotos(message).catch(() => undefined);
  const handleOpenDraftPhoto = (index: number) =>
    setPreview({ images: attachments.map(({ url, file }) => ({ url, name: file.name })), index });

  const isEmpty = !isError && (isDraft || isLoaded) && messages.length === 0;

  return (
    <div
      data-hide-bottom-tabs
      className="flex flex-col gap-3 bg-ink px-4 pt-[max(8px,env(safe-area-inset-top))] max-lg:fixed max-lg:inset-0 max-lg:z-50 lg:h-full lg:rounded-2xl"
    >
      <div className="flex min-h-11 shrink-0 items-center gap-2.5">
        <UIButton
          size="square"
          bg="glass"
          aria-label={t('app.back')}
          data-ph-capture-attribute-label="Go back"
          onClick={onBack}
          className="size-11"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </UIButton>
        {conversation || isDraft ? (
          <button
            type="button"
            aria-label={staffLabel(title, peerRoles, t)}
            data-ph-capture-attribute-label={isGroup ? 'Open group settings' : 'Open chat profile'}
            onClick={handleHeaderClick}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-blue"
          >
            <UIAvatar size="mobileSm" imgSrc={avatar} alt="" className="shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col gap-px">
              <UIStaffName roles={peerRoles} className="text-base font-semibold">
                {title}
              </UIStaffName>
              {conversation && <ChatStatus conversation={conversation} />}
            </span>
          </button>
        ) : (
          // the avatar and the name, until the conversation loads
          <div aria-hidden="true" className="flex flex-1 items-center gap-2.5">
            <span className="size-8 animate-pulse rounded-full bg-white-10" />
            <span className="h-4 w-35 animate-pulse rounded-lg bg-white-10" />
          </div>
        )}
        {conversation && (
          <UIButton
            size="square"
            bg="glass"
            aria-label={t('chat.threadSearch')}
            aria-expanded={isSearchTyping}
            onClick={handleSearchOpen}
            className="size-11"
          >
            <Search size={18} aria-hidden="true" />
          </UIButton>
        )}
      </div>
      {search.query && <ChatThreadSearch search={search} withField={false} />}
      <ChatHighlight.Provider value={search.query}>
        <ChatThreadActionsContext.Provider value={threadActions}>
          <div className="relative -mx-4 min-h-0 flex-1" role="log" aria-label={t('app.messages')}>
            {missingTarget ? (
              <p role="status">{t('chat.messageDeleted')}</p>
            ) : isError || historyError ? (
              <div className="px-4">
                <UIQueryError retry={historyError ? () => void retryHistory() : onRetry} />
              </div>
            ) : !isDraft && (isPending || !conversation) ? (
              <ConversationSkeleton bottom={composerHeight} />
            ) : (
              <Virtuoso
                key={aroundId ?? 'latest'}
                ref={list}
                data={messages}
                firstItemIndex={firstItemIndex}
                rangeChanged={loadOlderMessages}
                computeItemKey={messageKey}
                initialTopMostItemIndex={
                  targetIndex >= 0 ? { index: targetIndex, align: 'center' } : LATEST_MESSAGE
                }
                alignToBottom
                followOutput={followNewMessages}
                components={threadComponents}
                style={{ '--composer-space': `${composerHeight + 8}px` } as CSSProperties}
                className="scrollbar-hidden h-full"
                itemContent={(itemIndex, message) => {
                  const index = itemIndex - firstItemIndex;
                  return (
                    <div className="px-4">
                      <Message
                        message={message}
                        previous={messages[index - 1]}
                        next={messages[index + 1]}
                        isMine={isOwnMessage(message, me?.id)}
                        isGroup={isGroup}
                        isReadShown={message.id === readMessageId}
                        names={names}
                        onDelete={setDeleting}
                        onPhotoError={handlePhotoError}
                        onPreview={setPreview}
                        flash={
                          message.id === target && flashKey !== flashedKey ? flashKey : undefined
                        }
                        onFlashEnd={setFlashedKey}
                      />
                    </div>
                  );
                }}
              />
            )}
            {/* the cat centres on the screen; a draft shows the request's rule instead */}
            {isEmpty && (
              <div
                className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-center"
                style={{ bottom: composerHeight }}
              >
                <UIEmpty>
                  <p>{isDraft ? t('chat.requestFirstMessage', { name: title }) : t('app.empty')}</p>
                </UIEmpty>
              </div>
            )}
            {!isError && !historyError && (
              // over the list's bottom, so messages scroll on under it
              <div
                ref={setComposer}
                className="absolute inset-x-0 bottom-0 px-4 pb-[max(12px,env(safe-area-inset-bottom))]"
              >
                {draftUnavailable ? (
                  <p role="status" className="rounded-2xl bg-white-5 p-4 text-secondary">
                    {t('chat.unavailable')}
                  </p>
                ) : !conversation && !isDraft ? (
                  <div
                    aria-hidden="true"
                    className="h-11 animate-pulse rounded-[22px] bg-white-10"
                  />
                ) : conversation && isRequestBlocking ? (
                  <ChatRequestBar conversation={conversation} onDeclined={onBack} />
                ) : (
                  <MessageComposer
                    conversationId={id}
                    isGroup={isGroup}
                    onChoiceSend={() => {
                      search.leaveMatch();
                      setQuote(undefined);
                    }}
                    text={text}
                    onTextChange={(next) => {
                      setValue('text', next);
                      // Typed text stays when the student opens another chat and comes back.
                      if (draftKey && !editing) setChatDraft(draftKey, next);
                      if (!isDraft && !editing && next.trim()) sendTyping();
                    }}
                    photos={editing ? [] : attachments}
                    onAddPhotos={add}
                    onRetryPhoto={retry}
                    onRemovePhoto={remove}
                    isAttachHidden={isDraft || Boolean(editing)}
                    isSendDisabled={
                      editing ? !text.trim() || isEditing : !isValid || isCreatingRequest
                    }
                    onSend={() => void handleSend()}
                    onOpenPhoto={handleOpenDraftPhoto}
                    bar={
                      editing ? (
                        <ChatComposerBar
                          title={t('chat.editing')}
                          text={chatMessageText(editing, t)}
                          cancelLabel={t('chat.editCancel')}
                          onCancel={() => setEditing(null)}
                        />
                      ) : (
                        reply && (
                          <ChatComposerBar
                            title={t('chat.replyTo', {
                              name: reply.sender.deleted
                                ? t('app.accountDeleted')
                                : authorName(reply.sender) || t('apiState.student'),
                            })}
                            text={chatMessageText(reply, t)}
                            cancelLabel={t('chat.replyCancel')}
                            onCancel={() => setReply(null)}
                          />
                        )
                      )
                    }
                  />
                )}
              </div>
            )}
          </div>
        </ChatThreadActionsContext.Provider>
      </ChatHighlight.Provider>
      <ChatConfirm
        open={deleting !== null}
        onOpenChange={handleDeleteOpenChange}
        title={t('chat.deleteMessageTitle')}
        description={t('chat.deleteMessageDescription')}
        confirmLabel={t('app.remove')}
        onConfirm={handleDeleteConfirm}
        isPending={isDeleting}
      />
      <ChatImagePreview
        preview={preview}
        onIndexChange={(index) => setPreview((previous) => previous && { ...previous, index })}
        onClose={() => setPreview(null)}
      />
      <UISearchOverlay
        isOpen={isSearchTyping}
        value={searchText}
        onChangeText={setSearchText}
        onSubmit={handleSearchSubmit}
        onClose={handleSearchClose}
        placeholder={t('chat.threadSearch')}
        submitLabel={t('topbar.search')}
      />
    </div>
  );
}

/** The mobile app's ChatThreadSkeleton: six plain 56px bubbles above the composer, mine on the right. */
function ConversationSkeleton({ bottom }: { bottom: number }) {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      aria-label={t('apiState.loading')}
      className="flex h-full flex-col justify-end gap-1.5 px-4"
      style={{ paddingBottom: bottom + 8 }}
    >
      {CHAT_SKELETON_BUBBLES.map(({ isMine, width }, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`h-14 animate-pulse rounded-2xl bg-white-10 ${isMine ? 'self-end' : 'self-start'}`}
          style={{ width }}
        />
      ))}
    </div>
  );
}
