import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appStoreFor } from './stores';

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148';

test('appStoreFor passes the ad campaign to Google Play as an install referrer', () => {
  const href = appStoreFor(
    ANDROID,
    '/get',
    '?utm_source=meta&utm_medium=paid&utm_campaign=52576240827456',
  );
  assert.equal(
    href,
    'https://play.google.com/store/apps/details?id=com.uniezz&referrer=' +
      encodeURIComponent('utm_source=meta&utm_medium=paid&utm_campaign=52576240827456'),
  );
});

test('appStoreFor keeps plain store links without a campaign or off the app paths', () => {
  assert.equal(
    appStoreFor(ANDROID, '/get'),
    'https://play.google.com/store/apps/details?id=com.uniezz',
  );
  assert.equal(appStoreFor(IPHONE, '/get'), 'https://apps.apple.com/pl/app/uniezz/id6835052645');
  assert.equal(appStoreFor(IPHONE, '/', '?utm_campaign=1'), undefined);
});

test('appStoreFor passes the ad campaign to the App Store as a campaign token', () => {
  assert.equal(
    appStoreFor(IPHONE, '/get', '?utm_source=meta&utm_campaign=52576240827456'),
    'https://apps.apple.com/pl/app/uniezz/id6835052645?pt=128877631&ct=meta-52576240827456&mt=8',
  );
});
