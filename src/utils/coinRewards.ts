import type { QueryClient } from '@tanstack/react-query';
import { createElement } from 'react';
import baseToast from 'react-hot-toast';
// Direct path: the components barrel pulls in the API client and its env check.
import { UICoin } from '@/ui/components/UICoin';
import type { components } from '@/@types/schema';
import i18n from '@/i18n';
import { formatCompactNumber } from './numberFormat';

/** Coins a mutation response says it paid; 0 when it has no `coinsEarned`. */
export function coinsEarned(data: unknown): number {
  if (!data || typeof data !== 'object' || !('coinsEarned' in data)) return 0;
  return typeof data.coinsEarned === 'number' && data.coinsEarned > 0 ? data.coinsEarned : 0;
}

/**
 * Shows a toast whenever a mutation pays Uniezz coins. Every response that can
 * pay coins carries `coinsEarned`, so it also marks the quests, history and balance as changed.
 */
export function showCoinRewards(queryClient: QueryClient) {
  return queryClient.getMutationCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success') return;
    const { data } = event.action;
    if (!data || typeof data !== 'object' || !('coinsEarned' in data)) return;
    // Likes, replies and posts move quest progress even when they pay nothing.
    void queryClient.invalidateQueries({ queryKey: ['rewards'] });
    const count = coinsEarned(data);
    const mutationKey = event.mutation.options.mutationKey;
    const profilePatchAlreadyWroteMe =
      Array.isArray(mutationKey) && mutationKey[0] === 'profile' && mutationKey[1] === 'update';
    if (count > 0 && !profilePatchAlreadyWroteMe) {
      queryClient.setQueryData<components['schemas']['Profile']>(['profile', 'me'], (profile) =>
        profile ? { ...profile, coins: profile.coins + count } : profile,
      );
    }
    // One fixed id: nested mutations (publish wraps create) report the same coins twice.
    // shortcut: two different rewards at the same moment show only the last; sum them if that happens.
    if (count > 0) {
      baseToast(
        i18n.t('rewards.coinsEarned', {
          amount: formatCompactNumber(count, i18n.resolvedLanguage),
        }),
        {
          id: 'coin-reward',
          icon: createElement(UICoin, { className: 'size-5' }),
        },
      );
    }
  });
}
