import type { FeedPostSource } from '@/@types';
import type { components } from '@/@types/schema';
import type { ProfileFormSchema } from '@/schemas';

export const PRIVACY_SETTINGS = [
  ['showEmail', 'apiState.showEmail'],
  ['showFaculty', 'apiState.showFaculty'],
  ['showYear', 'apiState.showYear'],
] as const;

export const PROFILE_POST_TABS = [
  'posts',
  'liked',
  'saved',
] as const satisfies readonly FeedPostSource[];

export const PROFILE_POST_TAB_KEYS = {
  posts: 'feed.posts',
  liked: 'feed.liked',
  saved: 'feed.saved',
} as const;

// the header's height under the safe area: 44px row plus its 12px bottom padding
export const PROFILE_PHONE_HEADER_HEIGHT = 56;

export function urlHost(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

// The backend counts the avatar toward this limit.
export const MAX_PROFILE_PHOTOS = 6;

export function profileFormDefaults(profile: components['schemas']['Profile']): ProfileFormSchema {
  return {
    first: profile.firstName ?? '',
    last: profile.lastName ?? '',
    bio: profile.bio ?? '',
    interests: profile.interests?.join(', ') ?? '',
    privacy: { ...profile.privacy },
    photo: profile.avatarUrl ?? '/app/avatar.png',
    avatarFile: undefined,
    banner: profile.bannerUrl ?? '',
    bannerFile: undefined,
    song: profile.songUrl ?? '',
    gender: profile.gender,
  };
}
