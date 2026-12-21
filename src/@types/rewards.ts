import type { z } from 'zod';
import type { challengeSchema, shopItemSchema } from '@/schemas';
import type { components } from './schema';

export type CoinGrant = components['schemas']['CoinGrant'];
export type DailyQuests = components['schemas']['DailyQuests'];
export type QuestProgress = components['schemas']['QuestProgress'];
export type Challenge = components['schemas']['Challenge'];
export type ChallengeText = components['schemas']['ChallengeText'];
export type MyChallenge = components['schemas']['MyChallenge'];
export type ChallengeCreateBody = components['schemas']['CreateChallengeInputBody'];
export type ChallengeAction = ChallengeCreateBody['action'];
export type ChallengePeriod = ChallengeCreateBody['period'];
export type ChallengeUpdateBody = components['schemas']['UpdateChallengeInputBody'];
export type ChallengeUpdateInput = { id: string; body: ChallengeUpdateBody };
export type ChallengeFormInput = z.input<typeof challengeSchema>;
export type ChallengeFormSchema = z.output<typeof challengeSchema>;

export type CoinRate = components['schemas']['CoinRate'];
export type CoinRateInput = { key: string; amount: number };
export type ShopItem = components['schemas']['ShopItem'];
export type ShopItemCreateBody = components['schemas']['CreateShopItemInputBody'];
export type ShopItemInput = { id: string; body: components['schemas']['ShopItemTerms'] };
export type ShopItemFormInput = z.input<typeof shopItemSchema>;
export type ShopItemFormSchema = z.output<typeof shopItemSchema>;
export type CoinRateRowProps = { rate: CoinRate };
export type ShopItemFormDialogProps = {
  open: boolean;
  /** Left out to add a new item. */
  item?: ShopItem;
  onClose: () => void;
};
export type ShopItemFormProps = {
  id: string;
  item?: ShopItem;
  onSubmit: (values: ShopItemFormSchema) => void;
  onDirtyChange?: (dirty: boolean) => void;
};
