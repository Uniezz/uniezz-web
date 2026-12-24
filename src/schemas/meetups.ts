import { z } from 'zod';
import type { MeetupBody, MeetupFormInput, MeetupFormSchema } from '@/@types';

export const MEETUP_TEXT_MAX = 100;
const MAX_LEAD_MS = 92 * 24 * 60 * 60 * 1000;

const shortText = z.string().trim().min(1).max(MEETUP_TEXT_MAX);

// The backend's limits for a meetup, which the app calls a plan.
export const meetupSchema = z.object({
  goal: shortText,
  place: shortText,
  point: z
    .object({ latitude: z.number(), longitude: z.number() })
    .nullable()
    .refine((point) => point !== null),
  startsAt: z.iso.datetime({ local: true }).refine((value) => {
    const lead = new Date(value).getTime() - Date.now();
    return lead > 0 && lead <= MAX_LEAD_MS;
  }),
  durationMinutes: z.coerce.number().int().min(15).max(720),
  capacity: z.coerce.number().int().min(2).max(500),
});

export const meetupFormValues: MeetupFormInput = {
  goal: '',
  place: '',
  point: null,
  startsAt: '',
  durationMinutes: 90,
  capacity: 100,
};

export function meetupBody({ point, startsAt, ...values }: MeetupFormSchema): MeetupBody {
  return { ...values, ...point!, startsAt: new Date(startsAt).toISOString() };
}
