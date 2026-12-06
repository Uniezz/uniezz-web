import { Link, useLocation } from '@tanstack/react-router';
import { Images } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { FeedPostCardProps } from '@/@types';
import { UIAvatar, UIPanel, UIStaffName, UITags, UIUniversityLogo } from '@/ui/components';
import { cn } from '@/ui/cn';
import { authorName, isAuthorProfilePath, postDate } from '@/utils';
import { useMyProfile } from '@/hooks';

export function FeedPostCard({ post, filters, source = 'posts' }: FeedPostCardProps) {
  const { t, i18n } = useTranslation();
  const href = useLocation({ select: (location) => location.href });
  const { data: me } = useMyProfile();
  const image = post.mediaUrls?.[0];
  const isQuestion = post.type === 'question';
  const locale = i18n.resolvedLanguage ?? 'en';
  const isOnAuthorProfile = isAuthorProfilePath(href, post.author.id, me?.id);
  return (
    <div className="group relative">
      <UIPanel
        surface="tint"
        className={cn(
          // beUI's card: a raised surface whose edge brightens under the pointer
          'overflow-hidden rounded-2xl border-border bg-card p-0 transition-colors duration-200 group-hover:border-border-strong group-hover:bg-white-5',
          // On a phone, the mobile app's card: author and title first, the cover inset at the bottom.
          '',
          image ? '' : '',
        )}
      >
        {image && (
          <div className="relative h-50 overflow-hidden">
            <img src={image} alt="" className="size-full object-cover" />
            {(post.mediaUrls?.length ?? 0) > 1 && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ink-70 px-2.5 py-1 text-detail font-semibold text-white">
                <Images className="size-4" aria-hidden="true" />
                {post.mediaUrls?.length}
              </span>
            )}
            {/* On a phone, the mobile app's event date pill on the cover. */}
          </div>
        )}
        <div className="min-w-0 p-5.5">
          {/* On a phone, the mobile app's author row: always the creation date; the event date sits on the cover. */}

          <div
            className={cn(
              'mb-3 flex items-center gap-3',
              post.type !== 'announcement' && !image && 'pr-24',
            )}
          >
            <UIAvatar
              size="regular"
              imgSrc={post.author.avatarUrl ?? '/app/avatar.png'}
              alt=""
              className=""
            />
            {/* On a phone, name, university logo and date share one line; the name truncates first. */}
            <div className="min-w-0">
              <p className="text-label font-medium text-white-80">
                <UIStaffName roles={post.author.roles}>
                  {/* Already on the author's profile: a link would only reload this page. */}
                  {isOnAuthorProfile ? (
                    authorName(post.author) || t('apiState.student')
                  ) : (
                    <Link
                      to="/connections/students/$profileId"
                      data-ph-capture-attribute-label="Open post author profile"
                      params={{ profileId: post.author.id }}
                      search={{ studentSearch: undefined, from: href }}
                      className="relative z-20 rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-blue"
                    >
                      {authorName(post.author) || t('apiState.student')}
                    </Link>
                  )}
                </UIStaffName>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-detail text-secondary">
                <UIUniversityLogo universityId={post.author.universityId} size="xs" />
                <span>
                  <span className="">{post.author.universityId.toUpperCase()} </span>·{' '}
                  {postDate(post, locale)}
                </span>
              </p>
            </div>
          </div>
          <h2 className="text-card-title font-semibold tracking-[-0.6px] wrap-anywhere">
            {post.title}
          </h2>

          <UITags tags={post.tags} variant="hashtag" max={1} className="mt-3 gap-1.5" />
        </div>
      </UIPanel>
      {post.type !== 'announcement' && (
        <span className="pointer-events-none absolute top-3 right-3 z-20 rounded-full border border-border bg-background/70 px-2.5 py-1 text-detail font-medium text-white-80 backdrop-blur-md">
          {isQuestion ? t('app.question') : t('app.event')}
        </span>
      )}
      <Link
        to="/feed/post/$postId"
        params={{ postId: post.id }}
        search={{ postFrom: href, postFilters: filters, postSource: source }}
        data-ph-capture-attribute-label="Open post"
        aria-label={`${t('app.viewPost')}: ${post.title}`}
        skullet-ignore=""
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-blue"
      />
    </div>
  );
}
