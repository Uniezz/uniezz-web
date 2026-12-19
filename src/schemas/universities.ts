import { z } from 'zod';
import type {
  University,
  UniversityBody,
  UniversityFormInput,
  UniversityFormSchema,
} from '@/@types/auth';

// Number inputs give strings; these must hold a number in range.
const requiredNumber = (min: number, max: number, integer = false) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        value !== '' &&
        Number.isFinite(Number(value)) &&
        Number(value) >= min &&
        Number(value) <= max &&
        (!integer || Number.isInteger(Number(value))),
    );

/** The domains field, one per line or separated by commas, as the API's lowercase list. */
export const parseDomains = (text: string) => [
  ...new Set(
    text
      .toLowerCase()
      .split(/[\s,]+/)
      .filter(Boolean),
  ),
];

// The same limits the backend checks, so a save fails here instead of with a 422.
export const universitySchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[a-z0-9][a-z0-9-]{0,31}$/),
    name: z.string().trim().min(3).max(200),
    authMethod: z.enum(['USOS', 'OTP', 'DOCUMENT']),
    position: requiredNumber(0, 10_000, true),
    radonInstitutionId: z.union([z.literal(''), z.uuid()]),
    domains: z
      .string()
      .refine((text) =>
        parseDomains(text).every(
          (domain) => domain.length >= 3 && domain.length <= 253 && domain.includes('.'),
        ),
      )
      .refine((text) => parseDomains(text).length <= 20),
    faculties: z
      .array(
        z.object({
          // kept when editing, so courses keep pointing at the faculty
          id: z.string().optional(),
          name: z.string().trim().min(3).max(200),
          address: z.string().trim().min(1).max(200),
          latitude: requiredNumber(-90, 90),
          longitude: requiredNumber(-180, 180),
        }),
      )
      .max(50),
  })
  // students of an OTP university log in with a code sent to their university email
  .refine(({ authMethod, domains }) => authMethod !== 'OTP' || parseDomains(domains).length > 0, {
    path: ['domains'],
  });

/** Form values for a new university, or the current values of one being edited. */
export function universityFormValues(university?: University): UniversityFormInput {
  return {
    id: university?.id ?? '',
    name: university?.name ?? '',
    authMethod: (university?.authMethod as UniversityFormInput['authMethod']) ?? 'OTP',
    position: String(university?.position ?? ''),
    radonInstitutionId: university?.radonInstitutionId ?? '',
    domains: (university?.domains ?? []).join('\n'),
    faculties: (university?.faculties ?? []).map((faculty) => ({
      id: faculty.id,
      name: faculty.name,
      address: faculty.address,
      latitude: String(faculty.location.latitude),
      longitude: String(faculty.location.longitude),
    })),
  };
}

/** The form values as the API body; the PUT replaces every field, so the full lists are sent. */
export function universityBody(values: UniversityFormSchema): UniversityBody {
  return {
    name: values.name,
    authMethod: values.authMethod,
    position: Number(values.position),
    ...(values.radonInstitutionId && { radonInstitutionId: values.radonInstitutionId }),
    domains: parseDomains(values.domains),
    faculties: values.faculties.map(({ id, name, address, latitude, longitude }) => ({
      ...(id && { id }),
      name,
      address,
      latitude: Number(latitude),
      longitude: Number(longitude),
    })),
  };
}
