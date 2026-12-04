import {
  createFileRoute,
  Link,
  Outlet,
  useLocation,
  useMatchRoute,
  useRouter,
  retainSearchParams,
} from '@tanstack/react-router';
import { ChevronLeft, ChevronRight, Send, CornerUpLeft, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from 'skullet/react';
import type { FeedComment, FeedPostSearch } from '@/@types';
import { ApiRequestError } from '@/api';
import { cn } from '@/ui/cn';
import { inputStyles } from '@/ui/components/UIInput/variants';
import {
  UIAvatar,
  UIButton,
  UICopyLink,
  UIEmojiPicker,
  UIEmpty,
  UIPanel,
  UIQueryError,
  UIStaffName,
} from '@/ui/components';
import { listComponents } from '@/ui/virtuoso';
import { Virtuoso } from 'react-virtuoso';
import {
  useFeedPost,
  useFeedPosts,
  useFeedComments,
  useCreateComment,
  useMyProfile,
  useLeaveWhenGone,
  usePhoneViewport,
} from '@/hooks';
import { useGoBack, useNarrowViewport } from '@/hooks';
import {
  apiErrorKey,
  authorName,
  feedPostNeighbours,
  formatCompactNumber,
  isAuthorProfilePath,
  postUrl,
  toast,
} from '@/utils';
import { FeedCommentItem, FeedCommentsSkeleton } from '@/components/features/feed';
import { FeedLikeButton } from '@/components/features/feed';
import { FeedSaveButton } from '@/components/features/feed';
import { sampleComment, samplePost } from '@/utils';
import { FeedPostActions } from '@/components/features/feed';
import { PostMedia } from '@/components/features/feed';
import { PostDetails, PostPhonePage } from '@/components/features/feed';
import { commentSchema, feedPostSearchSchema } from '@/schemas';
import { SendToChatButton } from '@/components/features/chat/SendToChatButton';

export const Route = createFileRoute('/_app/feed/post/$postId')({
  validateSearch: (search: Record<string, unknown>): FeedPostSearch =>
    feedPostSearchSchema.parse(search),
  search: { middlewares: [retainSearchParams(['postFilters', 'postSource'])] },
  remountDeps: ({ params }) => params.postId,
  component: PostRoute,
});

// Below lg, the mobile app's stack screen; from lg up, the desktop two-column page.
function PostRoute() {
  const isPhone = usePhoneViewport();
  const { postId } = Route.useParams();
  const { postFrom, postFilters = {}, postSource = 'posts' } = Route.useSearch();
  const isEditing = useMatchRoute()({ to: '/feed/post/$postId/edit', params: { postId } });
  if (!isPhone) return <FeedPostPage />;
  // the edit screen is its own full screen on a phone, with nothing behind it
  if (isEditing) return <Outlet />;
  return (
    <PostPhonePage
      postId={postId}
      postFrom={postFrom}
      postFilters={postFilters}
      postSource={postSource}
    />
  );
}

function FeedPostPage() {
  const { postId } = Route.useParams();
  const { t, i18n } = useTranslation();
  const { postFrom, postFilters = {}, postSource = 'posts' } = Route.useSearch();
  const {
    data: loadedPost,
    isPending: isPostPending,
    isError: isPostError,
    error: postError,
    refetch: refetchPost,
  } = useFeedPost(postId);
  const {
    data: navigationPosts,
    isPending: isNavigationPending,
    isError: isNavigationError,
    refetch: refetchNavigation,
  } = useFeedPosts(postFilters, postSource);
  const navigation = feedPostNeighbours(postId, navigationPosts?.pages);
  const {
    data: commentData,
    isPending: areCommentsPending,
    isError: areCommentsError,
    refetch: refetchComments,
    hasNextPage: hasMoreComments,
    isFetchingNextPage: isFetchingMoreComments,
    fetchNextPage: fetchMoreComments,
  } = useFeedComments(postId);
  const { createComment, isPending: isCreatingComment } = useCreateComment();
  const router = useRouter();
  const goBack = useGoBack();
  const handleBack = () => goBack({ href: postFrom ?? '/feed' });
  const href = useLocation({ select: (location) => location.href });
  const { data: me } = useMyProfile();
  const [commentDraft, setCommentDraft] = useState('');
  const isNarrow = useNarrowViewport();
  const [replyTo, setReplyTo] = useState<FeedComment | null>(null);
  useLeaveWhenGone(
    postError,
    t('share.postGone'),
    () => void router.navigate({ to: '/feed', search: { postFrom: undefined }, replace: true }),
  );
  const [isCommentMultiline, setIsCommentMultiline] = useState(false);
  const post = loadedPost ?? (isPostPending ? samplePost : undefined);
  if (!post) {
    return (
      <div className="space-y-4">
        <Link
          to="/feed"
          search={{ postFrom: undefined }}
          data-ph-capture-attribute-label={t('app.back')}
          className="inline-flex items-center gap-2 text-label text-secondary"
        >
          <ChevronLeft className="size-4" /> {t('app.back')}
        </Link>
        {isPostError ? <UIQueryError retry={() => void refetchPost()} /> : <UIEmpty />}
      </div>
    );
  }

  const previous = navigation?.previousId;
  const next = navigation?.nextId;
  const comments = isPostPending
    ? [sampleComment, { ...sampleComment, id: 'skeleton-2' }]
    : (commentData?.pages.flatMap((page) => page.items ?? []) ?? []);

  const sendComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = commentSchema.safeParse(commentDraft);
    if (!result.success || isCreatingComment) return;
    const replyToCommentId = replyTo?.id;
    try {
      await createComment({
        id: postId,
        content: result.data,
        replyToCommentId,
      });
      setCommentDraft('');
      setReplyTo(null);
      setIsCommentMultiline(false);
    } catch (error) {
      const limited = error instanceof ApiRequestError && error.status === 429;
      toast.error(t(limited ? 'apiState.commentRateLimit' : apiErrorKey(error)));
    }
  };

  const hasMedia = (post.mediaUrls?.length ?? 0) > 0;

  const author = (
    <>
      <UIAvatar size="md" imgSrc={post.author.avatarUrl ?? '/app/avatar.png'} alt="" />
      <UIStaffName roles={post.author.roles} className="text-label font-medium text-white">
        {authorName(post.author) || t('apiState.student')}
      </UIStaffName>
    </>
  );
  const postHeader = (
    <>
      <div className="flex items-center justify-between gap-3">
        {/* Opened from the author's profile: Back already returns there, a link would only loop. */}
        {isAuthorProfilePath(postFrom, post.author.id, me?.id) ? (
          <div className="flex w-fit items-center gap-3 max-md:min-w-0">{author}</div>
        ) : (
          <Link
            to="/connections/students/$profileId"
            data-ph-capture-attribute-label="Open post author profile"
            params={{ profileId: post.author.id }}
            search={{ studentSearch: undefined, from: href }}
            className="flex w-fit items-center gap-3 rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-blue max-md:min-w-0"
          >
            {author}
          </Link>
        )}
        {post.type !== 'announcement' && (
          <span className="app-tag shrink-0 border-white-20 bg-surface px-2 py-1">
            {post.type === 'question' ? t('app.question') : t('app.event')}
          </span>
        )}
      </div>
      <PostDetails post={post} large={!hasMedia} />
    </>
  );
  const postActions = (
    // On a phone, the stats row closes the post card, as in the mobile app.
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 max-md:border-t max-md:border-white-10 max-md:pt-3">
      <FeedLikeButton id={post.id} kind="post" liked={post.likedByMe} count={post.likesCount} />
      <FeedSaveButton id={post.id} saved={post.savedByMe} />
      <SendToChatButton card={{ itemType: 'post', itemId: post.id }} />
      <UICopyLink
        url={postUrl(post.id)}
        analyticsLabel="Copy post link"
        iconOnly
        className="text-white"
      />
      <FeedPostActions post={post} />
    </div>
  );

  return (
    <>
      <Skeleton loading={isPostPending} label={t('apiState.loading')}>
        <div className="relative mx-auto max-w-5xl">
          <button
            type="button"
            onClick={handleBack}
            data-ph-capture-attribute-label={postFrom ? t('app.back') : t('feed.title')}
            className="mb-5 inline-flex min-h-11 items-center gap-2 px-2 py-2 text-label text-secondary transition-colors hover:text-white max-md:mb-3 xl:absolute xl:top-0 xl:-left-32 xl:mb-0"
          >
            <ChevronLeft className="size-5" /> {postFrom ? t('app.back') : t('feed.title')}
          </button>
          <div inert={isPostPending} className="relative">
            <div className="grid min-w-0 items-stretch gap-5 md:h-[calc(100svh-9rem)] md:min-h-0 md:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] xl:h-[calc(100svh-56px)]">
              {hasMedia ? (
                <UIPanel className="overflow-hidden p-0 max-md:rounded-2xl">
                  <PostMedia images={post.mediaUrls ?? []} />
                </UIPanel>
              ) : (
                // On a phone, the post sits in the card above the comments instead.
                <UIPanel
                  surface="tint"
                  className="flex min-h-0 flex-col gap-4 bg-ink/20 p-6 backdrop-blur-[48px] max-md:hidden sm:p-8"
                >
                  {postHeader}
                </UIPanel>
              )}
              {/* On a phone, as in the mobile app: the post is a card, the comments and their field sit on the page. */}
              <UIPanel
                surface="tint"
                className="flex min-h-0 min-w-0 flex-col bg-ink/20 p-0 backdrop-blur-[48px] max-md:overflow-visible max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:backdrop-blur-none"
              >
                <div className="max-h-[45%] shrink-0 space-y-3 overflow-y-auto border-b border-white-10 p-5.5 max-md:space-y-4 max-md:rounded-card max-md:border max-md:bg-white-5 max-md:p-2.5 md:p-6">
                  {hasMedia ? postHeader : <div className="space-y-3 md:hidden">{postHeader}</div>}
                  {postActions}
                </div>
                <section
                  aria-label={t('app.comments')}
                  className="flex min-h-0 flex-1 flex-col max-md:order-last"
                >
                  <h2 className="mt-5 flex items-baseline gap-2 text-md font-semibold tracking-[-0.4px] md:hidden">
                    {t('app.comments')}
                    <span className="text-detail font-normal text-secondary">
                      {formatCompactNumber(post.commentsCount, i18n.resolvedLanguage)}
                    </span>
                  </h2>
                  <Virtuoso
                    data={comments}
                    computeItemKey={(_, comment) => comment.id}
                    endReached={() => {
                      if (hasMoreComments && !isFetchingMoreComments && !areCommentsError) {
                        void fetchMoreComments();
                      }
                    }}
                    components={listComponents}
                    // Below md the page has no fixed height and scrolls as a whole.
                    useWindowScroll={isNarrow}
                    aria-label={t('app.comments')}
                    className="min-h-0 flex-1"
                    itemContent={(_, comment) => (
                      <div role="listitem" className="px-5.5 pt-5 max-md:px-1 max-md:pt-4 md:px-6">
                        <FeedCommentItem comment={comment} onReply={setReplyTo} />
                      </div>
                    )}
                  />
                  {areCommentsPending && !isPostPending && (
                    <div className="p-5.5 max-md:px-1 md:p-6">
                      <FeedCommentsSkeleton />
                    </div>
                  )}
                  {areCommentsError && <UIQueryError retry={() => void refetchComments()} />}
                </section>
                {/* On a phone, right under the post: the bottom tabs leave no room to pin it to the screen. */}
                <form
                  onSubmit={sendComment}
                  className="shrink-0 border-t border-white-10 p-4 max-md:border-t-0 max-md:px-0 max-md:pb-0 md:p-5"
                >
                  {replyTo && (
                    <div className="mb-3 flex min-w-0 items-start gap-2 px-1">
                      <CornerUpLeft
                        className="mt-1 size-4 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1 text-detail leading-relaxed">
                        <p className="text-secondary">
                          {t('apiState.replyingTo', {
                            name: authorName(replyTo.author) || t('apiState.student'),
                          })}
                        </p>
                        <p className="max-h-20 overflow-y-auto wrap-anywhere whitespace-pre-wrap text-white-80">
                          {replyTo.content ?? t('apiState.deletedComment')}
                        </p>
                      </div>
                      <UIButton
                        bg="transparent"
                        size="icon"
                        className="-mt-1 shrink-0 border-0 text-secondary"
                        aria-label={t('postComposer.cancel')}
                        onClick={() => setReplyTo(null)}
                      >
                        <X size={18} aria-hidden="true" />
                      </UIButton>
                    </div>
                  )}
                  <div
                    className={cn(
                      inputStyles(),
                      'relative py-1 pr-3 focus-within:border-white-10 max-md:min-h-12 max-md:pl-4',
                      isCommentMultiline ? 'rounded-2xl' : 'rounded-full',
                    )}
                  >
                    <textarea
                      autoComplete="off"
                      value={commentDraft}
                      onChange={(event) => {
                        setCommentDraft(event.target.value);
                        setIsCommentMultiline(event.currentTarget.scrollHeight > 32);
                      }}
                      onKeyDown={(event) => {
                        if (
                          event.key === 'Enter' &&
                          !event.shiftKey &&
                          !event.nativeEvent.isComposing
                        ) {
                          event.preventDefault();
                          event.currentTarget.form?.requestSubmit();
                        }
                      }}
                      rows={1}
                      maxLength={1000}
                      disabled={isCreatingComment}
                      aria-label={t('app.addComment')}
                      placeholder={t('app.addComment')}
                      className="field-sizing-content max-h-28 min-h-6 min-w-0 flex-1 resize-none bg-transparent p-0 text-label leading-6 text-white outline-none placeholder:text-secondary max-md:text-base"
                    />
                    <UIEmojiPicker
                      disabled={isCreatingComment}
                      className={cn(
                        '-my-1 shrink-0 motion-safe:transition-transform motion-safe:duration-200',
                        !commentDraft.trim() && 'translate-x-11.5',
                        isCommentMultiline && 'self-end',
                      )}
                    />
                    <UIButton
                      type="submit"
                      disabled={isCreatingComment}
                      size="icon"
                      bg="transparent"
                      aria-label={t('app.send')}
                      tabIndex={commentDraft.trim() ? 0 : -1}
                      aria-hidden={!commentDraft.trim()}
                      className={cn(
                        '-my-1 shrink-0 self-end border-transparent enabled:hover:bg-transparent motion-safe:transition-opacity motion-safe:duration-200',
                        !commentDraft.trim() && 'pointer-events-none opacity-0 disabled:opacity-0',
                      )}
                    >
                      <Send size={16} aria-hidden="true" />
                    </UIButton>
                  </div>
                </form>
              </UIPanel>
            </div>
            {isNavigationError && <UIQueryError retry={() => void refetchNavigation()} />}
            <nav
              aria-label={t('app.postNavigation')}
              className="pointer-events-none absolute inset-y-0 -right-32 -left-32 grid min-h-11 grid-cols-[8rem_minmax(0,1fr)_8rem] items-center max-xl:static max-xl:mt-5 max-xl:flex max-xl:justify-between"
            >
              {isNavigationPending ? (
                <>
                  <Skeleton
                    loading
                    label={t('apiState.loading')}
                    className="col-start-1 row-start-1 size-11 justify-self-center"
                  >
                    <UIButton
                      size="icon"
                      bg="secondary"
                      className="size-11"
                      aria-label={t('app.previousPost')}
                    >
                      <ChevronLeft className="size-5" />
                    </UIButton>
                  </Skeleton>
                  <Skeleton
                    loading
                    label={t('apiState.loading')}
                    className="col-start-3 row-start-1 size-11 justify-self-center"
                  >
                    <UIButton
                      size="icon"
                      bg="secondary"
                      className="size-11"
                      aria-label={t('app.nextPost')}
                    >
                      <ChevronRight className="size-5" />
                    </UIButton>
                  </Skeleton>
                </>
              ) : previous ? (
                <Link
                  to="/feed/post/$postId"
                  data-ph-capture-attribute-label={t('app.previousPost')}
                  params={{ postId: previous }}
                  search={{ postFrom, postFilters, postSource }}
                  aria-label={t('app.previousPost')}
                  className="hover:bg-white-15 pointer-events-auto col-start-1 row-start-1 grid size-11 shrink-0 place-items-center justify-self-center rounded-full bg-white-10"
                >
                  <ChevronLeft className="size-5" />
                </Link>
              ) : (
                <span skullet-ignore="" className="col-start-1 row-start-1" />
              )}
              {next && (
                <Link
                  to="/feed/post/$postId"
                  data-ph-capture-attribute-label={t('app.nextPost')}
                  params={{ postId: next }}
                  search={{ postFrom, postFilters, postSource }}
                  aria-label={t('app.nextPost')}
                  className="hover:bg-white-15 pointer-events-auto col-start-3 row-start-1 grid size-11 shrink-0 place-items-center justify-self-center rounded-full bg-white-10"
                >
                  <ChevronRight className="size-5" />
                </Link>
              )}
              {!next && <span skullet-ignore="" className="col-start-3 row-start-1" />}
            </nav>
          </div>
        </div>
      </Skeleton>
      <Outlet />
    </>
  );
}
