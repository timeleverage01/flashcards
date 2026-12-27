import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCard,
  deleteCard,
  createSampleCards,
  getLearningCards,
  parseStoredCards,
  getTodayDate,
} from '../src/cards.js';

const TODAY = '2026-12-27';

test('AC1: 앞면 "apple", 뒷면 "사과"를 추가하면 상자 1·오늘 복습·미졸업 카드 1개가 추가된다', () => {
  const result = addCard([], 'apple', '사과', TODAY);
  assert.equal(result.ok, true);
  assert.equal(result.cards.length, 1);

  const card = result.cards[0];
  assert.equal(card.front, 'apple');
  assert.equal(card.back, '사과');
  assert.equal(card.box, 1);
  assert.equal(card.nextReview, TODAY);
  assert.equal(card.graduated, false);
  assert.equal(typeof card.id, 'string');
  assert.ok(card.id.length > 0);
  assert.notEqual(card.id, '0');
});

test('AC2: 공백만 입력하거나 비어 있으면 추가되지 않고 안내 문구를 반환한다', () => {
  const emptyFront = addCard([], '   ', '사과', TODAY);
  assert.equal(emptyFront.ok, false);
  assert.ok(emptyFront.error.length > 0);

  const emptyBack = addCard([], 'apple', '   ', TODAY);
  assert.equal(emptyBack.ok, false);
  assert.ok(emptyBack.error.length > 0);
});

test('AC7: 대소문자를 무시하고 중복 단어 추가를 차단한다', () => {
  const first = addCard([], 'apple', '사과', TODAY);
  assert.equal(first.ok, true);

  const duplicate = addCard(first.cards, ' Apple ', '능금', TODAY);
  assert.equal(duplicate.ok, false);
  assert.match(duplicate.error, /이미 등록/);
});

test('F1: 앞뒤 공백은 자동으로 제거되어 저장된다', () => {
  const result = addCard([], '  banana  ', '  바나나  ', TODAY);
  assert.equal(result.ok, true);
  assert.equal(result.cards[0].front, 'banana');
  assert.equal(result.cards[0].back, '바나나');
});

test('F4/AC9: 지정한 id의 카드만 삭제되고 원본 배열은 변경되지 않는다', () => {
  const first = addCard([], 'apple', '사과', TODAY);
  const second = addCard(first.cards, 'banana', '바나나', TODAY);
  const afterDelete = deleteCard(second.cards, first.card.id);

  assert.equal(second.cards.length, 2);
  assert.equal(afterDelete.length, 1);
  assert.equal(afterDelete[0].front, 'banana');
});

test('F2: getLearningCards는 졸업하지 않은 학습 중 카드만 반환한다', () => {
  const cards = [
    { id: '1', front: 'apple', back: '사과', box: 1, nextReview: TODAY, graduated: false, createdAt: '' },
    { id: '2', front: 'ubiquitous', back: '어디에나 있는', box: 5, nextReview: null, graduated: true, createdAt: '' },
  ];
  const learning = getLearningCards(cards);
  assert.equal(learning.length, 1);
  assert.equal(learning[0].front, 'apple');
});

test('AC6: 첫 방문 예시 카드는 orange, book, serendipity 3장이며 apple과 겹치지 않는다', () => {
  const samples = createSampleCards(TODAY);
  assert.equal(samples.length, 3);
  assert.deepEqual(
    samples.map((c) => c.front),
    ['orange', 'book', 'serendipity']
  );
  assert.ok(samples.every((c) => c.nextReview === TODAY && c.graduated === false));
});

test('AC17: 손상된 JSON 문자열을 파싱하면 빈 배열을 안전하게 반환한다', () => {
  const broken = parseStoredCards('{ broken json');
  assert.equal(broken.ok, false);
  assert.deepEqual(broken.cards, []);

  const notArray = parseStoredCards('{"front":"apple"}');
  assert.equal(notArray.ok, false);
  assert.deepEqual(notArray.cards, []);

  const valid = parseStoredCards('[]');
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.cards, []);
});

test('getTodayDate: YYYY-MM-DD 형식을 반환한다', () => {
  const dateStr = getTodayDate(new Date(2026, 11, 27));
  assert.equal(dateStr, '2026-12-27');
});
