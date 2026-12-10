import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dormBody, dormFormValues, dormSchema } from './housing';

const base = { ...dormFormValues(), name: 'DS Femina' };

test('dormSchema takes a dorm with only a name', () => {
  assert.equal(dormSchema.safeParse(base).success, true);
});

test('dormSchema wants both coordinates or neither', () => {
  assert.equal(dormSchema.safeParse({ ...base, latitude: '51.2' }).success, false);
  assert.equal(
    dormSchema.safeParse({ ...base, latitude: '51.2', longitude: '22.5' }).success,
    true,
  );
  assert.equal(dormSchema.safeParse({ ...base, latitude: '91', longitude: '22.5' }).success, false);
});

test('dormSchema wants all three price fields, max at least min', () => {
  const prices = { priceMin: '550', priceMax: '900', pricesCheckedOn: '2026-10-01' };
  assert.equal(dormSchema.safeParse({ ...base, ...prices }).success, true);
  assert.equal(dormSchema.safeParse({ ...base, ...prices, pricesCheckedOn: '' }).success, false);
  assert.equal(dormSchema.safeParse({ ...base, ...prices, priceMax: '500' }).success, false);
  assert.equal(dormSchema.safeParse({ ...base, ...prices, priceMin: '5.5' }).success, false);
  assert.equal(dormSchema.safeParse({ ...base, priceMin: '550' }).success, false);
});

test('a new dorm checks prices today, and the date alone is not sent', () => {
  assert.match(base.pricesCheckedOn, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(dormBody(dormSchema.parse(base)), { name: 'DS Femina', universityIds: [] });
});

test('dormSchema takes only https Google Maps links', () => {
  assert.equal(
    dormSchema.safeParse({ ...base, googleMapsUrl: 'http://maps.app.goo.gl/a' }).success,
    false,
  );
  assert.equal(
    dormSchema.safeParse({ ...base, googleMapsUrl: 'https://maps.app.goo.gl/a' }).success,
    true,
  );
});

test('dormBody leaves out empty fields and sends numbers', () => {
  const values = dormSchema.parse({
    ...base,
    latitude: '51.2441',
    longitude: '22.5426',
    priceMin: '550',
    priceMax: '900',
    pricesCheckedOn: '2026-10-01',
  });
  assert.deepEqual(dormBody(values), {
    name: 'DS Femina',
    universityIds: [],
    latitude: 51.2441,
    longitude: 22.5426,
    priceMin: 550,
    priceMax: 900,
    pricesCheckedOn: '2026-10-01',
  });
});
