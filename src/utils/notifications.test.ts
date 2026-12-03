import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AppNotification } from '@/@types';
import { isKnownNotification, notificationTarget } from './notifications';

const base = { actor: { id: 'u1' }, postId: null, courseId: null } as unknown as AppNotification;

test('notificationTarget opens the post, the course, else the actor', () => {
  assert.deepEqual(notificationTarget({ ...base, event: 'post_like', postId: 'p1' }), {
    kind: 'post',
    id: 'p1',
  });
  assert.deepEqual(notificationTarget({ ...base, event: 'course_comment', courseId: 'c1' }), {
    kind: 'course',
    id: 'c1',
  });
  assert.deepEqual(notificationTarget({ ...base, event: 'follow' }), { kind: 'student', id: 'u1' });
});

test('isKnownNotification skips events the app cannot word', () => {
  assert.ok(isKnownNotification({ ...base, event: 'match' }));
  assert.ok(!isKnownNotification({ ...base, event: 'birthday' }));
});
