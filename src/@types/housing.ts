import type { z } from 'zod';
import type { dormSchema } from '@/schemas';
import type { components } from './schema';

export type Dorm = components['schemas']['Dorm'];
export type DormPhoto = components['schemas']['DormPhoto'];
export type DormBody = components['schemas']['DormRequest'];
export type DormUpdateInput = { id: string; body: DormBody };
export type DormFormInput = z.input<typeof dormSchema>;
export type DormFormSchema = z.output<typeof dormSchema>;

export type DormFormDialogProps = {
  open: boolean;
  /** Left out to add a new dorm. */
  dorm?: Dorm;
  onClose: () => void;
};

export type DormFormProps = {
  id: string;
  dorm?: Dorm;
  onSubmit: (values: DormFormSchema) => void;
  onDirtyChange?: (dirty: boolean) => void;
};

export type DormGoogleReviewsDialogProps = { dorm: Dorm | null; onClose: () => void };

export type AddDormPhotoButtonProps = { dormId: string };

export type DormGoogleReviewListProps = { dormId: string };

export type DormPhotosDialogProps = { dorm: Dorm | null; onClose: () => void };

export type DormPhotoListProps = { dormId: string };
