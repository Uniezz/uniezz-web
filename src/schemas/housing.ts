import { z } from 'zod';
import type { Dorm, DormBody, DormFormInput, DormFormSchema } from '@/@types';

// Number inputs give strings, "" when empty; the body turns them into numbers.
const optionalNumber = (min: number, max: number, integer = false) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (Number.isFinite(Number(value)) &&
          Number(value) >= min &&
          Number(value) <= max &&
          (!integer || Number.isInteger(Number(value)))),
    );

export const dormSchema = z
  .object({
    name: z.string().trim().min(3).max(150),
    address: z.string().trim().max(300),
    description: z.string().trim().max(5000),
    googleMapsUrl: z.union([z.literal(''), z.url({ protocol: /^https$/ })]),
    latitude: optionalNumber(-90, 90),
    longitude: optionalNumber(-180, 180),
    priceMin: optionalNumber(0, 100_000, true),
    priceMax: optionalNumber(0, 100_000, true),
    pricesCheckedOn: z.union([z.literal(''), z.iso.date()]),
    universityIds: z.array(z.string()),
  })
  // The backend takes a location as both coordinates and prices as all three fields, or none;
  // the date defaults to today and is left out of the body without prices.
  .refine(({ latitude, longitude }) => (latitude === '') === (longitude === ''), {
    path: ['longitude'],
  })
  .refine(({ priceMin, priceMax }) => (priceMin === '') === (priceMax === ''), {
    path: ['pricesCheckedOn'],
  })
  .refine(({ priceMin, pricesCheckedOn }) => priceMin === '' || pricesCheckedOn !== '', {
    path: ['pricesCheckedOn'],
  })
  .refine(
    ({ priceMin, priceMax }) => priceMin === '' || priceMax === '' || +priceMax >= +priceMin,
    { path: ['priceMax'] },
  );

/** Form values for a new dorm, or the current values of one being edited. */
export function dormFormValues(dorm?: Dorm): DormFormInput {
  const text = (value: string | number | null | undefined) => (value == null ? '' : String(value));
  return {
    name: dorm?.name ?? '',
    address: text(dorm?.address),
    description: text(dorm?.description),
    googleMapsUrl: text(dorm?.googleMapsUrl),
    latitude: text(dorm?.latitude),
    longitude: text(dorm?.longitude),
    priceMin: text(dorm?.priceMin),
    priceMax: text(dorm?.priceMax),
    // sv formats a local date as YYYY-MM-DD.
    pricesCheckedOn: dorm?.pricesCheckedOn ?? new Date().toLocaleDateString('sv'),
    universityIds: dorm?.universityIds ?? [],
  };
}

/** The form values as the API body; the PUT replaces every field, so empty ones are left out to clear them. */
export function dormBody(values: DormFormSchema): DormBody {
  return {
    name: values.name,
    universityIds: values.universityIds,
    ...(values.address && { address: values.address }),
    ...(values.description && { description: values.description }),
    ...(values.googleMapsUrl && { googleMapsUrl: values.googleMapsUrl }),
    ...(values.latitude && {
      latitude: Number(values.latitude),
      longitude: Number(values.longitude),
    }),
    ...(values.priceMin && {
      priceMin: Number(values.priceMin),
      priceMax: Number(values.priceMax),
      pricesCheckedOn: values.pricesCheckedOn,
    }),
  };
}
