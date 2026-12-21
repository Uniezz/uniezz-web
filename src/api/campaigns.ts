import type { CampaignBody, CampaignInput, CampaignScheduleInput } from '@/@types';
import { api } from './client';

export async function getCampaigns(cursor?: string) {
  const { data } = await api.GET('/campaigns', { params: { query: { cursor } } });
  return data!;
}

export async function createCampaign(body: CampaignBody) {
  const { data } = await api.POST('/campaigns', { body });
  return data!;
}

export async function replaceCampaign({ id, body }: CampaignInput) {
  const { data } = await api.PUT('/campaigns/{id}', { params: { path: { id } }, body });
  return data!;
}

export async function deleteCampaign(id: string) {
  await api.DELETE('/campaigns/{id}', { params: { path: { id } } });
}

export async function scheduleCampaign({ id, sendAt }: CampaignScheduleInput) {
  const { data } = await api.PUT('/campaigns/{id}/schedule', {
    params: { path: { id } },
    body: { sendAt },
  });
  return data!;
}

export async function unscheduleCampaign(id: string) {
  const { data } = await api.DELETE('/campaigns/{id}/schedule', { params: { path: { id } } });
  return data!;
}

export async function testCampaign(id: string) {
  await api.POST('/campaigns/{id}/test', { params: { path: { id } } });
}

export async function unsubscribeFromEmailNews(id: string) {
  await api.POST('/campaigns/unsubscribe/{id}', { params: { path: { id } } });
}
