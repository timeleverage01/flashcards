import test from 'node:test';
import assert from 'node:assert/strict';
import { getBoxCounts } from '../src/cards.js';

test('AC19: 카드가 없으면 상자 1~5 모두 0으로 반환한다', () => {
  assert.deepEqual(getBoxCounts([]), { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
});

test('AC19: 학습 중 카드의 상자별 개수를 정확히 집계하고 졸업한 카드는 제외한다', () => {
  const cards = [
    { id: '1', front: 'orange', back: '오렌지', box: 1, nextReview: '2026-12-28', graduated: false, createdAt: '' },
    { id: '2', front: 'book', back: '책', box: 2, nextReview: '2026-12-28', graduated: false, createdAt: '' },
    { id: '3', front: 'serendipity', back: '뜻밖의 행운', box: 1, nextReview: '2026-12-28', graduated: false, createdAt: '' },
    { id: '4', front: 'apple', back: '사과', box: 5, nextReview: '2027-01-10', graduated: false, createdAt: '' },
    { id: '5', front: 'done', back: '완료', box: 5, nextReview: null, graduated: true, createdAt: '' },
  ];

  const counts = getBoxCounts(cards);
  assert.deepEqual(counts, { 1: 2, 2: 1, 3: 0, 4: 0, 5: 1 });
  assert.equal(cards.length, 5);
});
