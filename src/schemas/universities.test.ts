import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDomains, universityBody, universitySchema } from './universities';

const values = {
  id: 'answp',
  name: 'Akademia Nauk Stosowanych Wincentego Pola w Lublinie',
  authMethod: 'OTP' as const,
  position: '8',
  radonInstitutionId: 'fb71b030-d0fe-4b46-bac3-ede82f662a7e',
  domains: 'Student.Pol.edu.pl\npol.edu.pl, student.pol.edu.pl',
  faculties: [
    { name: 'Akademia Pola', address: 'ul. Choiny 2', latitude: '51.2', longitude: '22.5' },
  ],
};

test('parseDomains lowercases, splits on lines and commas, and drops repeats', () => {
  assert.deepEqual(parseDomains(values.domains), ['student.pol.edu.pl', 'pol.edu.pl']);
});

test('an OTP university needs a domain; a DOCUMENT one does not', () => {
  assert.equal(universitySchema.safeParse({ ...values, domains: '' }).success, false);
  const document = { ...values, authMethod: 'DOCUMENT' as const, domains: '' };
  assert.equal(universitySchema.safeParse(document).success, true);
});

test('universityBody sends numbers, keeps faculty ids and leaves out an empty POL-on id', () => {
  const parsed = universitySchema.parse({
    ...values,
    radonInstitutionId: '',
    faculties: [{ ...values.faculties[0], id: 'f1' }],
  });
  assert.deepEqual(universityBody(parsed), {
    name: values.name,
    authMethod: 'OTP',
    position: 8,
    domains: ['student.pol.edu.pl', 'pol.edu.pl'],
    faculties: [
      { id: 'f1', name: 'Akademia Pola', address: 'ul. Choiny 2', latitude: 51.2, longitude: 22.5 },
    ],
  });
});
