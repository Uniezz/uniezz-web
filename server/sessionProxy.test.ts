import assert from 'node:assert/strict';
import { test } from 'node:test';
import { proxyApi } from './sessionProxy';

const TOKEN = 'a'.repeat(43);

async function forwardedAuthorization(path: string, method = 'GET'): Promise<string | null> {
  let authorization: string | null = null;
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: Request) => {
    authorization = input.headers.get('authorization');
    return new Response('{}', { status: 200 });
  }) as typeof fetch;
  try {
    await proxyApi(
      new Request(`http://localhost/api${path}`, {
        method,
        headers: { cookie: `uniezz-session=${TOKEN}`, origin: 'http://localhost' },
      }),
      'https://backend.test',
      true,
    );
  } finally {
    globalThis.fetch = realFetch;
  }
  return authorization;
}

test('the session goes to app and invite endpoints, not to sign-in endpoints', async () => {
  assert.equal(await forwardedAuthorization('/profile/me'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/invites/me'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/roles'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/roles/1/members'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/permissions'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/otp/request'), null);
});

test('adding and editing a university sends the session; its sign-in list does not', async () => {
  assert.equal(await forwardedAuthorization('/auth/universities', 'POST'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/universities/kul', 'PUT'), `Bearer ${TOKEN}`);
  assert.equal(await forwardedAuthorization('/auth/universities'), null);
});
