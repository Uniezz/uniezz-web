import { api } from './client';

export async function getGrowth() {
  const { data } = await api.GET('/stats/growth');
  return data!.items ?? [];
}

export async function getActivity() {
  const { data } = await api.GET('/stats/activity');
  return data!;
}

export async function getStoreRatings() {
  const { data } = await api.GET('/stats/store-ratings');
  return data!.items ?? [];
}
