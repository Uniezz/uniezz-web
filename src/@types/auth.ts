import type { z } from 'zod';
import type { universitySchema } from '@/schemas';
import type { components, paths } from './schema';

export type OtpRequestInputBody = NonNullable<
  paths['/auth/otp/request']['post']['requestBody']['content']['application/json']
>;

export type OtpVerifyInputBody = NonNullable<
  paths['/auth/otp/verify']['post']['requestBody']['content']['application/json']
>;

export type University = components['schemas']['University'];
export type UniversityCreateBody = components['schemas']['CreateUniversityInputBody'];
export type UniversityBody = components['schemas']['UniversityRequest'];
export type UniversityUpdateInput = { id: string; body: UniversityBody };
export type UniversityFormInput = z.input<typeof universitySchema>;
export type UniversityFormSchema = z.output<typeof universitySchema>;

export type UniversityFormDialogProps = {
  open: boolean;
  /** Left out to add a new university. */
  university?: University;
  onClose: () => void;
};

export type UniversityFormProps = {
  id: string;
  university?: University;
  onSubmit: (values: UniversityFormSchema) => void;
  onDirtyChange?: (dirty: boolean) => void;
};
