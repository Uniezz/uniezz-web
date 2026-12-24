import type { MeetupCreateInput } from '@/@types';
import { POLAND_BOUNDS } from '@/utils/map';
import { api } from './client';

/** Official plans that have not ended, by start time. */
export async function getOfficialMeetups() {
  const [minLongitude, minLatitude, maxLongitude, maxLatitude] = POLAND_BOUNDS;
  const { data } = await api.GET('/meetups', {
    params: { query: { minLongitude, minLatitude, maxLongitude, maxLatitude } },
  });
  // shortcut: above 500 upcoming plans in Poland the API sends counts instead of items; ask it for an official filter then
  if (data!.cells?.length) throw new Error('Too many plans to list the official ones');
  return (data!.items ?? []).filter(({ official }) => official);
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
