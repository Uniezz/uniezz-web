import { api } from './client';

/** DOCUMENT universities sign in with Google or Apple, which the web lacks, so only moderation lists them. */
export async function getUniversities(includeDocument?: boolean) {
  const { data } = await api.GET('/auth/universities', {
    params: { query: { includeDocument } },
  });

  return data!;
}
