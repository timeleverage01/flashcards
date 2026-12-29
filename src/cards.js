// localStorage 저장 키 (SPEC.md 3.1)
export const STORAGE_KEY = 'flashcards.v1';

// 라이트너 상자별 복습 간격(일) 매핑 (SPEC.md 3.3)
const BOX_INTERVALS = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 14,
};

// 로컬 시간대 기준 'YYYY-MM-DD' 날짜 문자열을 반환한다 (SPEC.md 3.2, 4.3)
export function getTodayDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 고유 ID 생성 (배열 인덱스를 id로 쓰지 않는다 — SPEC.md 3.2)
function createId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `card_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
}

// 첫 방문 체험용 예시 카드 3장 생성 (SPEC.md 3.6, F11, AC6)
export function createSampleCards(today = getTodayDate()) {
  const baseTime = new Date(`${today}T09:00:00.000Z`).getTime();
  const samples = [
    ['orange', '오렌지', 1],
    ['book', '책', 2],
    ['serendipity', '뜻밖의 행운', 1],
  ];
  return samples.map(([front, back, box], index) => ({
    id: createId(),
    front,
    back,
    box,
    nextReview: today,
    graduated: false,
    createdAt: new Date(baseTime + index * 1000).toISOString(),
  }));
}

// 카드 추가 (SPEC.md 4.1, F1, AC1, AC2, AC7)
// 성공 시 { ok: true, cards, card }, 실패 시 { ok: false, error } 반환
export function addCard(cards, frontInput, backInput, today = getTodayDate()) {
  const front = String(frontInput ?? '').trim();
  const back = String(backInput ?? '').trim();

  // 앞면 또는 뒷면이 비어 있으면 추가하지 않는다 (AC2)
  if (!front || !back) {
    return { ok: false, error: '영어 단어와 뜻을 모두 입력해 주세요.' };
  }

  // 대소문자 구분 없이 중복 단어 차단 (학습 중 및 졸업 카드 포함 — SPEC.md 4.1, AC7)
  const normalizedFront = front.toLowerCase();
  const isDuplicate = cards.some((card) => card.front.trim().toLowerCase() === normalizedFront);
  if (isDuplicate) {
    return { ok: false, error: `"${front}" 단어는 이미 등록되어 있습니다.` };
  }

  const newCard = {
    id: createId(),
    front,
    back,
    box: 1,
    nextReview: today,
    graduated: false,
    createdAt: new Date().toISOString(),
  };

  return { ok: true, cards: [...cards, newCard], card: newCard };
}

// 카드 삭제 (SPEC.md F4, AC9)
export function deleteCard(cards, id) {
  return cards.filter((card) => card.id !== id);
}

// 학습 중 카드 목록 조회 (SPEC.md F2)
export function getLearningCards(cards) {
  return cards.filter((card) => !card.graduated);
}

// 앞면 또는 뒷면에 검색어가 포함된 카드만 필터링한다 (SPEC.md F12, 4.1, AC18)
export function filterCards(cards, queryInput) {
  const query = String(queryInput ?? '').trim().toLowerCase();
  if (!query) {
    return [...cards];
  }

  return cards.filter((card) => {
    const front = card.front.toLowerCase();
    const back = card.back.toLowerCase();
    return front.includes(query) || back.includes(query);
  });
}

// localStorage JSON 문자열을 안전하게 파싱한다 (SPEC.md 4.4, AC17)
export function parseStoredCards(rawJson) {
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) {
      return { ok: false, cards: [] };
    }
    return { ok: true, cards: parsed };
  } catch {
    return { ok: false, cards: [] };
  }
}

// 'YYYY-MM-DD' 날짜 문자열에 일수를 더해 반환한다 (월/연도 넘김 안전 처리 — SPEC.md 4.2, 4.3)
export function addDays(dateStr, days) {
  const [year, month, day] = dateStr.split('-').map(Number);
  // 시간대 오차를 피하기 위해 UTC 자정 기준으로 날짜를 계산한다
  const date = new Date(Date.UTC(year, month - 1, day + days));
  const nextYear = date.getUTCFullYear();
  const nextMonth = String(date.getUTCMonth() + 1).padStart(2, '0');
  const nextDay = String(date.getUTCDate()).padStart(2, '0');
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

// 학습 결과(알아요/몰라요)에 따라 새 카드 상태를 계산한다 — 원본 불변성 유지 (SPEC.md 4.2, F8)
export function gradeCard(card, isKnown, today) {

  if (isKnown) {
    // 상자 5에서 맞히면 상자는 5로 유지하고 졸업 처리한다 (AC14)
    if (card.box >= 5) {
      return {
        ...card,
        box: 5,
        graduated: true,
        nextReview: null,
      };
    }

    // 상자 1~4에서 맞히면 다음 상자로 올리고 해당 상자 간격만큼 복습일을 미룬다 (AC3)
    const nextBox = card.box + 1;
    return {
      ...card,
      box: nextBox,
      graduated: false,
      nextReview: addDays(today, BOX_INTERVALS[nextBox]),
    };
  }

  // 틀리면("몰라요") 상자 1로 초기화하고 내일(+1일) 복습으로 설정한다 (AC4)
  return {
    ...card,
    box: 1,
    graduated: false,
    nextReview: addDays(today, 1),
  };
}

// 오늘 복습 대상(졸업 제외, nextReview <= today)을 상자 번호 낮은 순으로 정렬해 반환한다 (SPEC.md 4.3, F5)
export function getDueCards(cards, today) {
  return cards
    .filter((card) => !card.graduated && card.nextReview !== null && card.nextReview <= today)
    .sort((a, b) => {
      if (a.box !== b.box) {
        return a.box - b.box;
      }
      return String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? ''));
    });
}

// 학습 중 카드의 상자별(1~5) 개수를 집계한 새 객체를 반환한다 (SPEC.md F13, AC19)
export function getBoxCounts(cards) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const card of cards) {
    if (!card.graduated && counts[card.box] !== undefined) {
      counts[card.box] += 1;
    }
  }
  return counts;
}
var DEBUG = true;