import { useSyncExternalStore } from 'react';
import { PHONE_QUERY } from '@/utils';

const subscribe = (callback: () => void): (() => void) => {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
const getSnapshot = (): boolean => window.matchMedia(PHONE_QUERY).matches;

export function usePhoneViewport(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
