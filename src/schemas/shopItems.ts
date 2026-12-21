import { z } from 'zod';
import type {
  ShopItem,
  ShopItemCreateBody,
  ShopItemFormInput,
  ShopItemFormSchema,
  ShopItemInput,
} from '@/@types';
import { localDateTime, toLocalInput } from './challenges';

// The pictures the mobile app ships (frames in uniezz-mobile src/utils/frames.ts); another key shows nothing there.
export const SHOP_FRAMES = ['cat', 'neon', 'fire', 'flowers', 'exams'] as const;

export const shopItemSchema = z
  .object({
    kind: z.enum(['badge', 'frame', 'perk']),
    value: z.string().trim().min(1).max(64),
    price: z.coerce.number().int().min(0).max(10_000),
    onSale: z.boolean(),
    startsAt: localDateTime,
    endsAt: localDateTime,
  })
  .refine(({ startsAt, endsAt }) => !startsAt || !endsAt || endsAt > startsAt, {
    path: ['endsAt'],
  });

export function shopItemFormValues(item?: ShopItem): ShopItemFormInput {
  return {
    kind: (item?.kind as ShopItemFormInput['kind'] | undefined) ?? 'badge',
    value: item?.value ?? '',
    price: item?.price ?? 150,
    onSale: item?.onSale ?? true,
    startsAt: toLocalInput(item?.startsAt ?? null),
    endsAt: toLocalInput(item?.endsAt ?? null),
  };
}

/** Price, dates and sale state: what can change later. */
export function shopItemTerms(values: ShopItemFormSchema): ShopItemInput['body'] {
  return {
    price: values.price,
    onSale: values.onSale,
    ...(values.startsAt && { startsAt: new Date(values.startsAt).toISOString() }),
    ...(values.endsAt && { endsAt: new Date(values.endsAt).toISOString() }),
  };
}

export function shopItemBody(values: ShopItemFormSchema): ShopItemCreateBody {
  return {
    kind: values.kind as ShopItemCreateBody['kind'],
    value: values.value,
    ...shopItemTerms(values),
  };
}
