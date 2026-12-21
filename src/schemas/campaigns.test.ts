import assert from 'node:assert/strict';
import { test } from 'node:test';
import { campaignBody, campaignFormValues, campaignSchema } from './campaigns';

const base = campaignFormValues();
const pl = { title: 'Nowości', text: 'Cześć' };
const valid = { ...base, texts: { ...base.texts, pl } };

test('a campaign needs a Polish text, a channel and an https link', () => {
  assert.equal(campaignSchema.safeParse(base).success, false);
  assert.equal(campaignSchema.safeParse(valid).success, true);
  assert.equal(campaignSchema.safeParse({ ...valid, push: false }).success, false);
  assert.equal(campaignSchema.safeParse({ ...valid, link: 'http://uniezz.pl' }).success, false);
  assert.equal(campaignSchema.safeParse({ ...valid, link: 'javascript:alert(1)' }).success, false);
  const half = { ...valid, texts: { ...valid.texts, en: { title: 'News', text: '' } } };
  assert.equal(campaignSchema.safeParse(half).success, false);
});

test('campaign body leaves out empty languages, link and picture', () => {
  assert.deepEqual(campaignBody(campaignSchema.parse(valid)), {
    push: true,
    email: false,
    texts: { pl },
    universityIds: [],
  });
});
