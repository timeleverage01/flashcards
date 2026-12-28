import {
  STORAGE_KEY,
  getTodayDate,
  addCard,
  deleteCard,
  createSampleCards,
  getLearningCards,
  filterCards,
  parseStoredCards,
  gradeCard,
  getDueCards,
  getBoxCounts,
} from './cards.js';

// 화면 요소 참조
const tabStudy = document.getElementById('tab-study');
const tabManage = document.getElementById('tab-manage');
const dueCountBadge = document.getElementById('due-count-badge');
const totalCountBadge = document.getElementById('total-count-badge');
const storageMessage = document.getElementById('storage-message');

const studySection = document.getElementById('study-section');
const studyProgress = document.getElementById('study-progress');
const studyArea = document.getElementById('study-area');
const studyEmpty = document.getElementById('study-empty');
const flashcardEl = document.getElementById('flashcard');
const studyBoxTag = document.getElementById('study-box-tag');
const studyRetryTag = document.getElementById('study-retry-tag');
const studySideLabel = document.getElementById('study-side-label');
const flashcardText = document.getElementById('flashcard-text');
const btnKnow = document.getElementById('btn-know');
const btnDontKnow = document.getElementById('btn-dont-know');
const studyFeedback = document.getElementById('study-feedback');

const manageSection = document.getElementById('manage-section');
const addCardForm = document.getElementById('add-card-form');
const frontInput = document.getElementById('front-input');
const backInput = document.getElementById('back-input');
const formMessage = document.getElementById('form-message');
const viewLearningBtn = document.getElementById('view-learning');
const viewGraduatedBtn = document.getElementById('view-graduated');
const searchInput = document.getElementById('search-input');
const boxStatsEl = document.getElementById('box-stats');
const cardListEl = document.getElementById('card-list');
const listEmptyEl = document.getElementById('list-empty');

// 앱 상태
let cards = loadCards();
let listView = 'learning';
let isFlipped = false;

// 학습 세션 임시 상태 (메모리 전용 — SPEC.md 3.4)
const retriedIds = new Set();
let studyQueue = buildStudyQueue();

// localStorage에 카드 배열 저장 (SPEC.md F11, 4.4)
function saveCards(nextCards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCards));
    storageMessage.textContent = '';
    return true;
  } catch (error) {
    console.error('카드 저장 실패:', error);
    storageMessage.textContent = '저장에 실패했습니다. 브라우저 저장 공간을 확인해 주세요.';
    return false;
  }
}

// localStorage에서 카드 불러오기 (첫 방문 예시 카드, 손상 JSON 복구)
function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const samples = createSampleCards();
      saveCards(samples);
      return samples;
    }
    const result = parseStoredCards(raw);
    if (!result.ok) {
      console.warn('저장된 카드 데이터가 손상되어 빈 목록으로 복구했습니다.');
    }
    return result.cards;
  } catch (error) {
    console.warn('저장소 접근 실패로 빈 목록으로 시작합니다.', error);
    return [];
  }
}

// 오늘 복습 대기열을 src/cards.js의 getDueCards로 생성한다 (SPEC.md F5)
function buildStudyQueue() {
  return getDueCards(cards, getTodayDate()).map((card) => card.id);
}

// 현재 학습 카드 객체 조회
function getCurrentCard() {
  while (studyQueue.length > 0) {
    const id = studyQueue[0];
    const found = cards.find((card) => card.id === id && !card.graduated);
    if (found) {
      return found;
    }
    studyQueue.shift();
  }
  return null;
}

// 탭 전환
function switchTab(tab) {
  const isStudy = tab === 'study';

  tabStudy.classList.toggle('active', isStudy);
  tabStudy.setAttribute('aria-selected', String(isStudy));
  tabManage.classList.toggle('active', !isStudy);
  tabManage.setAttribute('aria-selected', String(!isStudy));

  studySection.hidden = !isStudy;
  manageSection.hidden = isStudy;

  if (isStudy) {
    isFlipped = false;
    renderStudy();
  } else {
    renderCardList();
  }
}

// 상단 배지 숫자 갱신
function renderBadges() {
  const dueCount = studyQueue.filter((id) =>
    cards.some((card) => card.id === id && !card.graduated)
  ).length;
  dueCountBadge.textContent = String(dueCount);
  totalCountBadge.textContent = String(cards.length);
}

// 학습 모드 화면 렌더링 (F5, F6, F7, F10)
function renderStudy() {
  renderBadges();
  const card = getCurrentCard();
  studyProgress.textContent = `남은 카드 ${studyQueue.length}장`;

  if (!card) {
    studyArea.hidden = true;
    studyEmpty.hidden = false;
    return;
  }

  studyArea.hidden = false;
  studyEmpty.hidden = true;

  studyBoxTag.textContent = `상자 ${card.box}`;
  studyRetryTag.hidden = !retriedIds.has(card.id);
  flashcardEl.classList.toggle('flipped', isFlipped);
  studySideLabel.textContent = isFlipped
    ? '뒷면 · 클릭해서 앞면 보기'
    : '앞면 · 클릭해서 뒤집기';
  flashcardText.textContent = isFlipped ? card.back : card.front;
}

// F6: 카드 뒤집기
function handleFlip() {
  if (!getCurrentCard()) {
    return;
  }
  isFlipped = !isFlipped;
  renderStudy();
}

// 특정 카드 1장을 새 객체로 교체하고 저장한다
function replaceCard(updatedCard) {
  cards = cards.map((item) => (item.id === updatedCard.id ? updatedCard : item));
  saveCards(cards);
}

// F7, F8: 알아요 / 몰라요 처리 (반드시 src/cards.js의 gradeCard 사용)
function handleGrade(isKnown) {
  const card = getCurrentCard();
  if (!card) {
    return;
  }

  const today = getTodayDate();
  const updated = gradeCard(card, isKnown, today);
  studyQueue.shift();

  if (isKnown) {
    retriedIds.delete(card.id);
    replaceCard(updated);
    studyFeedback.textContent = updated.graduated
      ? `"${card.front}" 카드를 졸업했습니다!`
      : `"${card.front}" → 상자 ${updated.box} (다음 복습: ${updated.nextReview})`;
  } else if (!retriedIds.has(card.id)) {
    // 첫 번째 몰라요: 상자 1로 초기화하고 오늘 학습 대기열 맨 뒤로 1회 이동 (SPEC.md 4.2, AC4)
    retriedIds.add(card.id);
    replaceCard({ ...updated, nextReview: today });
    studyQueue.push(card.id);
    studyFeedback.textContent = `"${card.front}" → 상자 1로 이동 (오늘 마지막에 1번 더 복습합니다)`;
  } else {
    // 두 번째 몰라요: gradeCard 결과(상자 1, 내일 복습) 그대로 반영 (SPEC.md 4.2, AC4)
    retriedIds.delete(card.id);
    replaceCard(updated);
    studyFeedback.textContent = `"${card.front}" → 상자 1 (다음 복습: ${updated.nextReview})`;
  }

  isFlipped = false;
  renderStudy();
}

// 카드 목록이 비어 있을 때 보여줄 안내 문구를 반환한다
function getEmptyListMessage(query) {
  if (query.trim()) {
    return '검색 결과가 없습니다.';
  }
  if (listView === 'graduated') {
    return '아직 졸업한 카드가 없습니다.';
  }
  return '등록된 카드가 없습니다. 위에서 새 카드를 추가해 보세요.';
}

// 카드 1장(<li>) DOM 요소를 생성한다 (textContent 사용으로 XSS 방지)
function createCardListItem(card) {
  const item = document.createElement('li');
  item.className = 'card-item';

  const content = document.createElement('div');
  content.className = 'card-content';

  const frontEl = document.createElement('div');
  frontEl.className = 'card-front';
  frontEl.textContent = card.front;

  const backEl = document.createElement('div');
  backEl.className = 'card-back';
  backEl.textContent = card.back;

  const metaEl = document.createElement('div');
  metaEl.className = 'card-meta';

  const boxEl = document.createElement('span');
  boxEl.className = 'box-tag';
  boxEl.textContent = card.graduated ? '졸업 (상자 5)' : `상자 ${card.box}`;

  const reviewEl = document.createElement('span');
  reviewEl.textContent = card.graduated
    ? '완전 암기 완료'
    : `다음 복습: ${card.nextReview ?? '-'}`;

  metaEl.append(boxEl, reviewEl);
  content.append(frontEl, backEl, metaEl);

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-danger';
  deleteBtn.textContent = '삭제';
  deleteBtn.addEventListener('click', () => handleDeleteCard(card));

  item.append(content, deleteBtn);
  return item;
}

// F13: 학습 중 카드의 상자별(1~5) 개수를 화면에 그린다
function renderBoxStats() {
  const counts = getBoxCounts(cards);
  boxStatsEl.replaceChildren();
  for (let box = 1; box <= 5; box += 1) {
    const chip = document.createElement('span');
    chip.className = counts[box] > 0 ? 'stat-chip has-cards' : 'stat-chip';
    chip.textContent = `상자 ${box}: ${counts[box]}장`;
    boxStatsEl.append(chip);
  }
}

// F2, F4, F9, F12, F13: 카드 관리 목록 렌더링
function renderCardList() {
  renderBadges();
  renderBoxStats();
  const targetCards =
    listView === 'graduated'
      ? cards.filter((card) => card.graduated)
      : getLearningCards(cards);

  const query = searchInput.value;
  const visibleCards = filterCards(targetCards, query);
  cardListEl.replaceChildren();

  if (visibleCards.length === 0) {
    listEmptyEl.textContent = getEmptyListMessage(query);
    listEmptyEl.hidden = false;
    return;
  }

  listEmptyEl.hidden = true;
  for (const card of visibleCards) {
    cardListEl.append(createCardListItem(card));
  }
}

// 안내 메시지 표시
function setFormMessage(text, type = '') {
  formMessage.textContent = text;
  formMessage.className = type ? `message message-${type}` : 'message';
}

// F1: 카드 추가 (기존 src/cards.js의 addCard 사용)
function handleAddCard(event) {
  event.preventDefault();
  const result = addCard(cards, frontInput.value, backInput.value, getTodayDate());

  if (!result.ok) {
    setFormMessage(result.error, 'error');
    return;
  }

  cards = result.cards;
  saveCards(cards);
  // 새 카드는 오늘 복습 대상이므로 대기열을 다시 정렬해 반영한다
  studyQueue = buildStudyQueue();
  frontInput.value = '';
  backInput.value = '';
  frontInput.focus();
  setFormMessage(`"${result.card.front}" 카드를 추가했습니다.`, 'success');
  renderCardList();
}

// F4: 카드 삭제 확인창 후 삭제
function handleDeleteCard(card) {
  const confirmed = window.confirm(`"${card.front}" 카드를 정말 삭제할까요?`);
  if (!confirmed) {
    return;
  }

  cards = deleteCard(cards, card.id);
  retriedIds.delete(card.id);
  studyQueue = studyQueue.filter((id) => id !== card.id);
  saveCards(cards);
  setFormMessage(`"${card.front}" 카드를 삭제했습니다.`, 'success');
  renderCardList();
}

// 이벤트 연결
tabStudy.addEventListener('click', () => switchTab('study'));
tabManage.addEventListener('click', () => switchTab('manage'));
flashcardEl.addEventListener('click', handleFlip);
flashcardEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handleFlip();
  }
});
btnKnow.addEventListener('click', () => handleGrade(true));
btnDontKnow.addEventListener('click', () => handleGrade(false));
addCardForm.addEventListener('submit', handleAddCard);
searchInput.addEventListener('input', renderCardList);
viewLearningBtn.addEventListener('click', () => {
  listView = 'learning';
  viewLearningBtn.classList.add('active');
  viewGraduatedBtn.classList.remove('active');
  renderCardList();
});
viewGraduatedBtn.addEventListener('click', () => {
  listView = 'graduated';
  viewGraduatedBtn.classList.add('active');
  viewLearningBtn.classList.remove('active');
  renderCardList();
});

// 초기 렌더링
renderStudy();
