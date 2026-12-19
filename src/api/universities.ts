import type { UniversityCreateBody, UniversityUpdateInput } from '@/@types/auth';
import { api } from './client';

/** DOCUMENT universities sign in with Google or Apple, which the web lacks, so only moderation lists them. */
export async function getUniversities(includeDocument?: boolean) {
  const { data } = await api.GET('/auth/universities', {
    params: { query: { includeDocument } },
  });

  return data!;
}

export async function createUniversity(body: UniversityCreateBody) {
  const { data } = await api.POST('/auth/universities', { body });
  return data!;
}

export async function replaceUniversity({ id, body }: UniversityUpdateInput) {
  const { data } = await api.PUT('/auth/universities/{id}', { params: { path: { id } }, body });
  return data!;
}
