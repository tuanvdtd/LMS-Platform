import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unmeasuredTopics } from './recommendations.ts';

const t = (name: string) => ({ id: name, slug: name, name });

test('unmeasuredTopics: gom tên không trùng, bỏ qua lý do khác gap', () => {
  assert.deepEqual(
    unmeasuredTopics([
      { reason: { type: 'gap', topic: t('React JS'), pct: 35, unmeasuredPrereqs: [t('JavaScript')] } },
      { reason: { type: 'gap', topic: t('React JS'), pct: 35, unmeasuredPrereqs: [t('JavaScript')] } },
      { reason: { type: 'gap', topic: t('CSS'), pct: 20, unmeasuredPrereqs: [t('HTML')] } },
      { reason: { type: 'goal', topic: t('Docker') } },
    ]),
    ['JavaScript', 'HTML'],
  );
});
