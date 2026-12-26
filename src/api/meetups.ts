import type { MeetupCreateInput } from '@/@types';
import { POLAND_BOUNDS } from '@/utils/map';
import { api } from './client';

/** Every plan that has not ended, by start time. */
export async function getMeetups() {
  const [minLongitude, minLatitude, maxLongitude, maxLatitude] = POLAND_BOUNDS;
  const { data } = await api.GET('/meetups', {
    params: { query: { minLongitude, minLatitude, maxLongitude, maxLatitude } },
  });
  // shortcut: above 500 upcoming plans in Poland the API sends counts instead of items; load by the visible map then
  if (data!.cells?.length) throw new Error('Too many plans to list at once');
  return data!.items ?? [];
}

export async function getMeetup(id: string) {
  const { data } = await api.GET('/meetups/{id}', { params: { path: { id } } });
  return data!;
}

export async function createOfficialMeetup({ body, key }: MeetupCreateInput) {
  const { data } = await api.POST('/meetups/official', {
    params: { header: { 'Idempotency-Key': key } },
    body,
  });
  return data!;
}

export async function cancelMeetup(id: string) {
  await api.DELETE('/meetups/{id}', { params: { path: { id } } });
}
