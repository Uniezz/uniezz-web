import type { z } from 'zod';
import type { meetupSchema } from '@/schemas';
import type { components } from './schema';

export type MeetupBody = components['schemas']['MeetupRequest'];
export type MeetupPin = components['schemas']['MeetupPin'];
export type MeetupCreateInput = { body: MeetupBody; key: string };
export type MeetupPoint = Pick<MeetupBody, 'latitude' | 'longitude'>;
export type MeetupFormInput = z.input<typeof meetupSchema>;
export type MeetupFormSchema = z.output<typeof meetupSchema>;

export type MeetupFormDialogProps = { open: boolean; onClose: () => void };
export type MeetupFormProps = {
  id: string;
  onSubmit: (values: MeetupFormSchema) => void;
  onDirtyChange?: (dirty: boolean) => void;
};
export type MeetupMapProps = {
  meetups: MeetupPin[];
  selected: MeetupPin | undefined;
  onSelect: (id: string | null) => void;
};
export type MeetupCardProps = { meetup: MeetupPin };
export type MeetupPointPickerProps = { onChange: (point: MeetupPoint) => void };
