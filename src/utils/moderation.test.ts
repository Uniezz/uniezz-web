import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isRemovableTarget,
  moderationActionLabel,
  moderationGroundLabel,
  reportReasonLabel,
  reportTargetLabel,
  snapshotHasPreview,
  snapshotPreview,
} from './moderation';

test('report labels map known codes and fall back for unknown targets', () => {
  assert.equal(reportReasonLabel('hate_speech'), 'report.hateSpeech');
  assert.equal(reportTargetLabel('file'), 'moderation.targetFile');
  assert.equal(reportTargetLabel('toString'), 'moderation.targetOther');
  assert.equal(reportTargetLabel('event'), 'moderation.targetOther');
  assert.equal(moderationActionLabel('ban'), 'moderation.actionBan');
  assert.equal(moderationActionLabel('mute'), 'moderation.actionOther');
  assert.equal(isRemovableTarget('course'), true);
  assert.equal(isRemovableTarget('professor_review'), true);
  assert.equal(isRemovableTarget('message'), true);
  assert.equal(isRemovableTarget('dorm_review'), true);
  assert.equal(isRemovableTarget('meetup'), true);
  assert.equal(moderationGroundLabel('csae'), 'moderation.groundCsae');
  assert.equal(moderationGroundLabel('toString'), null);
  assert.equal(moderationGroundLabel(null), null);
  assert.equal(isRemovableTarget('user'), false);
});

test('snapshot preview shows the content and leaves out ids', () => {
  assert.deepEqual(snapshotPreview({ title: 'Hi', content: 'reported text', postId: 'p1' }), {
    heading: 'Hi',
    body: 'reported text',
    tags: [],
    photos: 0,
  });
  assert.deepEqual(snapshotPreview({ text: 'hi', kind: 'text', attachments: 2 }), {
    heading: undefined,
    body: 'hi',
    tags: [],
    photos: 2,
  });
  assert.deepEqual(
    snapshotPreview({
      firstName: 'Ewa',
      lastName: ' ',
      bio: 'bio',
      universityId: 'umcs',
      interests: ['Music', ' ', 3],
    }),
    { heading: 'Ewa', body: 'bio', tags: ['Music'], photos: 0 },
  );
  assert.deepEqual(
    snapshotPreview({ goal: 'Kawa', place: 'Costa', startsAt: '2026-12-30T10:00:00Z' }),
    { heading: 'Kawa', body: 'Costa', tags: [], photos: 0 },
  );
  assert.equal(snapshotPreview({ firstName: 'Ewa', username: 'ewa1' }).heading, 'Ewa @ewa1');
  assert.deepEqual(snapshotPreview({}), {
    heading: undefined,
    body: undefined,
    tags: [],
    photos: 0,
  });
  assert.deepEqual(snapshotPreview({ intent: 'Meet for coffee', interests: [] }), {
    heading: undefined,
    body: 'Meet for coffee',
    tags: [],
    photos: 0,
  });
  assert.equal(snapshotHasPreview(snapshotPreview({ text: 'x', attachments: 0 })), true);
  assert.equal(snapshotHasPreview(snapshotPreview({})), false);
});
