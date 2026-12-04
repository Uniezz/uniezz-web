import type { components } from '@/@types/schema';
import type { UpdateMeBody } from '@/@types';
import i18n from '@/i18n';
import { toast } from '@/utils/mutationProgress';
import { isStaff } from '@/utils/roles';
import { takeReturnPath } from '@/utils/shareLinks';
import { signOut } from './auth';
import { api } from './client';

export async function getMyProfile() {
  const { data } = await api.GET('/profile/me');
  return data!;
}

export async function updateMyProfile(body: UpdateMeBody) {
  const { data } = await api.PATCH('/profile/me', { body });
  return data!;
}

export async function completeMyOnboarding() {
  await api.PUT('/profile/onboarding');
}

export async function deleteMyProfile() {
  await api.DELETE('/profile/me');
}

export async function saveProgramme(body: components['schemas']['ProgrammeRequest'], id?: string) {
  const { data } = id
    ? await api.PUT('/profile/programmes/{id}', { params: { path: { id } }, body })
    : await api.POST('/profile/programmes', { body });
  return data!;
}

export async function deleteProgramme(id: string) {
  await api.DELETE('/profile/programmes/{id}', {
    params: { path: { id } },
  });
}

export async function listMyProgrammes() {
  const { data } = await api.GET('/profile/programmes');
  return data!;
}

export async function deleteMyAvatar() {
  await api.DELETE('/profile/avatar');
}

export async function deleteMyBanner() {
  await api.DELETE('/profile/banner');
}

export async function listMyProfilePhotos() {
  const { data } = await api.GET('/profile/photos');
  return data!;
}

export async function addMyProfilePhoto(mediaId: string) {
  await api.POST('/profile/photos', { body: { mediaId } });
}

export async function deleteMyProfilePhoto(id: string) {
  await api.DELETE('/profile/photos/{id}', { params: { path: { id } } });
}

export async function reorderMyProfilePhotos(mediaIds: string[]) {
  await api.PUT('/profile/photos', { body: { mediaIds } });
}

export async function getProfiles(q: string, cursor?: string) {
  const { data } = await api.GET('/profiles', {
    params: { query: { q: q || undefined, cursor } },
  });
  return data!;
}

export async function getPublicProfile(id: string) {
  const { data } = await api.GET('/profiles/{id}', { params: { path: { id } } });
  return data!;
}

export async function followProfile(id: string) {
  await api.PUT('/profiles/{id}/follow', { params: { path: { id } } });
}

export async function unfollowProfile(id: string) {
  await api.DELETE('/profiles/{id}/follow', { params: { path: { id } } });
}

export async function getProfileFollowers(id: string, cursor?: string) {
  const { data } = await api.GET('/profiles/{id}/followers', {
    params: { path: { id }, query: { cursor } },
  });
  return data!;
}

export async function getProfileFollowing(id: string, cursor?: string) {
  const { data } = await api.GET('/profiles/{id}/following', {
    params: { path: { id }, query: { cursor } },
  });
  return data!;
}

export async function getMyFollowers(cursor?: string) {
  const { data } = await api.GET('/profile/me/followers', { params: { query: { cursor } } });
  return data!;
}

export async function getMyFollowing(cursor?: string) {
  const { data } = await api.GET('/profile/me/following', { params: { query: { cursor } } });
  return data!;
}

/** Where a just-signed-in moderator or admin lands: the page they opened as a guest, or moderation. A student is signed out again: the web is for staff, students use the mobile app. */
export async function homeAfterSignIn(): Promise<string> {
  const profile = await getMyProfile().catch(() => undefined);
  // an unreadable profile is left to the app layout's own check
  if (profile && !isStaff(profile)) {
    await signOut().catch(() => undefined);
    toast.error(i18n.t('auth.staffOnly'));
    return '/';
  }
  return takeReturnPath() ?? '/moderation';
}
