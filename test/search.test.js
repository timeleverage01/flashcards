import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCards } from '../src/cards.js';

const SAMPLE_CARDS = [
  { id: '1', front: 'orange', back: '오렌지', box: 1, nextReview: '2026-12-27', graduated: false, createdAt: '' },
  { id: '2', front: 'book', back: '책', box: 2, nextReview: '2026-12-27', graduated: false, createdAt: '' },
  { id: '3', front: 'serendipity', back: '뜻밖의 행운', box: 1, nextReview: '2026-12-27', graduated: false, createdAt: '' },
];

test('AC18: 앞면 영어 단어 일부를 대소문자 구분 없이 검색한다', () => {
  const result = filterCards(SAMPLE_CARDS, '  ORA  ');
  assert.equal(result.length, 1);
  assert.equal(result[0].front, 'orange');
});

test('AC18: 뒷면 한글 뜻 일부로도 검색한다', () => {
  const result = filterCards(SAMPLE_CARDS, '책');
  assert.equal(result.length, 1);
  assert.equal(result[0].front, 'book');
});

test('AC18: 검색어가 비어 있거나 공백만 있으면 전체 카드를 반환한다', () => {
  assert.equal(filterCards(SAMPLE_CARDS, '').length, 3);
  assert.equal(filterCards(SAMPLE_CARDS, '   ').length, 3);
});

test('AC18: 일치하는 카드가 없으면 빈 배열을 반환한다', () => {
  const result = filterCards(SAMPLE_CARDS, '없는단어');
  assert.deepEqual(result, []);
});
