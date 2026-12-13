import type { DormBody, DormUpdateInput } from '@/@types';
import { api } from './client';

export async function getDorms(cursor?: string) {
  const { data } = await api.GET('/housing/dorms', { params: { query: { cursor } } });
  return data!;
}

export async function createDorm(body: DormBody) {
  const { data } = await api.POST('/housing/dorms', { body });
  return data!;
}

export async function replaceDorm({ id, body }: DormUpdateInput) {
  const { data } = await api.PUT('/housing/dorms/{id}', { params: { path: { id } }, body });
  return data!;
}

export async function importDormFromGoogle(id: string) {
  await api.POST('/housing/dorms/{id}/google-import', { params: { path: { id } } });
}

export async function addDormPhoto({ dormId, mediaId }: { dormId: string; mediaId: string }) {
  const { data } = await api.POST('/housing/dorms/{id}/photos', {
    params: { path: { id: dormId } },
    body: { mediaId },
  });
  return data!;
}

export async function getDormPhotos(dormId: string, cursor?: string) {
  const { data } = await api.GET('/housing/dorms/{id}/photos', {
    params: { path: { id: dormId }, query: { cursor } },
  });
  return data!;
}

export async function getPendingDormPhotos(cursor?: string) {
  const { data } = await api.GET('/housing/photos/pending', { params: { query: { cursor } } });
  return data!;
}

export async function approveDormPhoto(id: string) {
  await api.PUT('/housing/photos/{id}/approval', { params: { path: { id } } });
}

export async function setDormPhotoCover(id: string) {
  await api.PUT('/housing/photos/{id}/cover', { params: { path: { id } } });
}

export async function unsetDormPhotoCover(id: string) {
  await api.DELETE('/housing/photos/{id}/cover', { params: { path: { id } } });
}

export async function deleteDormPhoto(id: string) {
  await api.DELETE('/housing/photos/{id}', { params: { path: { id } } });
}

export async function getDormGoogleReviews(id: string, cursor?: string) {
  const { data } = await api.GET('/housing/dorms/{id}/google-reviews', {
    params: { path: { id }, query: { cursor } },
  });
  return data!;
}

export async function deleteGoogleReview(id: string) {
  await api.DELETE('/housing/google-reviews/{id}', { params: { path: { id } } });
}
