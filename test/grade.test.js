import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeCard } from '../src/cards.js';

const TODAY = '2026-12-27';

function makeCard(overrides = {}) {
  return {
    id: 'card-1',
    front: 'apple',
    back: '사과',
    box: 1,
    nextReview: TODAY,
    graduated: false,
    createdAt: '2026-12-27T09:00:00.000Z',
    ...overrides,
  };
}

test('AC3: 상자 1 카드를 알아요 처리하면 상자 2, 오늘 +2일로 갱신된다', () => {
  const next = gradeCard(makeCard({ box: 1 }), true, TODAY);
  assert.equal(next.box, 2);
  assert.equal(next.nextReview, '2026-12-29');
  assert.equal(next.graduated, false);
});

test('SPEC 3.3/4.2: 상자 2·3·4 카드를 알아요 처리하면 간격(4/7/14일)만큼 뒤로 미뤄진다', () => {
  const fromBox2 = gradeCard(makeCard({ box: 2 }), true, TODAY);
  assert.equal(fromBox2.box, 3);
  assert.equal(fromBox2.nextReview, '2026-12-31');

  const fromBox3 = gradeCard(makeCard({ box: 3 }), true, TODAY);
  assert.equal(fromBox3.box, 4);
  assert.equal(fromBox3.nextReview, '2027-01-03');

  const fromBox4 = gradeCard(makeCard({ box: 4 }), true, TODAY);
  assert.equal(fromBox4.box, 5);
  assert.equal(fromBox4.nextReview, '2027-01-10');
});

test('AC14: 상자 5 카드를 알아요 처리하면 졸업(graduated: true, nextReview: null)된다', () => {
  const next = gradeCard(makeCard({ box: 5 }), true, TODAY);
  assert.equal(next.box, 5);
  assert.equal(next.graduated, true);
  assert.equal(next.nextReview, null);
});

test('AC4: 상자 4 카드를 몰라요 처리하면 상자 1, 내일(+1일) 복습으로 초기화된다', () => {
  const next = gradeCard(makeCard({ box: 4 }), false, TODAY);
  assert.equal(next.box, 1);
  assert.equal(next.nextReview, '2026-12-28');
  assert.equal(next.graduated, false);
});

test('js-style: gradeCard는 원본 카드 객체를 바꾸지 않고 새 객체를 반환한다', () => {
  const original = makeCard({ box: 3 });
  const next = gradeCard(original, true, TODAY);
  assert.notEqual(next, original);
  assert.equal(original.box, 3);
  assert.equal(original.nextReview, TODAY);
  assert.equal(original.graduated, false);
});

test('SPEC 3.2: gradeCard는 id, front, back, createdAt 필드를 그대로 보존한다', () => {
  const original = makeCard({ box: 2 });
  const next = gradeCard(original, true, TODAY);
  assert.equal(next.id, original.id);
  assert.equal(next.front, original.front);
  assert.equal(next.back, original.back);
  assert.equal(next.createdAt, original.createdAt);
});

test('SPEC 4.2: 상자 1 카드를 몰라요 처리해도 상자 1을 유지하고 내일 복습이 된다', () => {
  const next = gradeCard(makeCard({ box: 1 }), false, TODAY);
  assert.equal(next.box, 1);
  assert.equal(next.nextReview, '2026-12-28');
  assert.equal(next.graduated, false);
});
