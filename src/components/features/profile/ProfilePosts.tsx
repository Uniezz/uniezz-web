import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { FeedPosts } from '@/components/features/feed';
import { useMyProfile } from '@/hooks';
import type { FeedPostSource, ProfilePostsProps } from '@/@types';
import { PROFILE_POST_TABS, PROFILE_POST_TAB_KEYS } from '@/utils';
import { UITabs, UITabsList, UITabsTrigger } from '@/ui/components';

export function ProfilePosts({ authorId, collections = true }: ProfilePostsProps) {
  const { t } = useTranslation();
  const { data: me } = useMyProfile();
  const showCollections = collections && me?.id === authorId;
  const [tab, setTab] = useState<FeedPostSource>('posts');

  return (
    <section className="space-y-4">
      {showCollections ? (
        <UITabs value={tab} onValueChange={setTab} variant="underline">
          <UITabsList
            aria-label={t('feed.posts')}
            className="sticky top-0 z-30 -mx-10 flex bg-background/80 px-10 pt-2 backdrop-blur-sm"
          >
            {PROFILE_POST_TABS.map((id) => (
              <UITabsTrigger
                key={id}
                value={id}
                id={`profile-posts-tab-${id}`}
                aria-controls="profile-posts-panel"
                data-ph-capture-attribute-label={`View profile ${id}`}
                className="flex-1 justify-center"
              >
                {t(PROFILE_POST_TAB_KEYS[id])}
              </UITabsTrigger>
            ))}
          </UITabsList>
        </UITabs>
      ) : (
        <h2 className="text-md font-bold">{t('feed.posts')}</h2>
      )}
      <div
        id="profile-posts-panel"
        role={showCollections ? 'tabpanel' : undefined}
        aria-labelledby={showCollections ? `profile-posts-tab-${tab}` : undefined}
        tabIndex={showCollections ? 0 : undefined}
      >
        <FeedPosts
          search=""
          filters={!showCollections || tab === 'posts' ? { authorId } : undefined}
          source={showCollections ? tab : 'posts'}
        />
      </div>
    </section>
  );
}
