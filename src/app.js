import {
  STORAGE_KEY,
  addCard,
  deleteCard,
  createSampleCards,
  getLearningCards,
  filterCards,
  parseStoredCards,
} from './cards.js';

// 화면 요소 참조
const addCardForm = document.getElementById('add-card-form');
const frontInput = document.getElementById('front-input');
const backInput = document.getElementById('back-input');
const formMessage = document.getElementById('form-message');
const storageMessage = document.getElementById('storage-message');
const searchInput = document.getElementById('search-input');
const cardListEl = document.getElementById('card-list');
const cardCountEl = document.getElementById('card-count');
const emptyStateEl = document.getElementById('empty-state');

// 앱 상태 (메모리상의 전체 카드 목록)
let cards = loadCards();

// localStorage에 카드 배열을 저장한다 (SPEC.md F11, 4.4)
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

// localStorage에서 카드를 불러온다 (첫 방문 시 예시 카드 생성, 손상 시 빈 목록 복구)
function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    // 첫 방문(저장 키가 아예 없을 때)에만 예시 카드 생성 (AC6)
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
    console.warn('저장소 접근에 실패해 빈 목록으로 시작합니다.', error);
    return [];
  }
}

// 안내 메시지를 표시한다
function setFormMessage(text, type = '') {
  formMessage.textContent = text;
  formMessage.className = type ? `message message-${type}` : 'message';
}

// F2, F12: 학습 중 카드 목록을 검색어로 필터링해 화면에 그린다
function renderCards() {
  const learningCards = getLearningCards(cards);
  const query = searchInput.value.trim();
  const visibleCards = filterCards(learningCards, query);

  cardCountEl.textContent = `${visibleCards.length}장`;
  cardListEl.innerHTML = '';

  if (visibleCards.length === 0) {
    emptyStateEl.textContent = query
      ? '검색 결과가 없습니다.'
      : '등록된 카드가 없습니다. 위에서 새 카드를 추가해 보세요.';
    emptyStateEl.hidden = false;
    return;
  }

  emptyStateEl.hidden = true;

  for (const card of visibleCards) {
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
    boxEl.textContent = `상자 ${card.box}`;

    const reviewEl = document.createElement('span');
    reviewEl.textContent = `다음 복습: ${card.nextReview ?? '-'}`;

    metaEl.append(boxEl, reviewEl);
    content.append(frontEl, backEl, metaEl);

    // F4: 삭제 버튼 (확인창 표시 후 삭제 — AC9)
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', () => handleDeleteCard(card));

    item.append(content, deleteBtn);
    cardListEl.append(item);
  }
}

// F1: 카드 추가 이벤트 처리
function handleAddCard(event) {
  event.preventDefault();
  const result = addCard(cards, frontInput.value, backInput.value);

  if (!result.ok) {
    setFormMessage(result.error, 'error');
    return;
  }

  cards = result.cards;
  saveCards(cards);
  renderCards();

  frontInput.value = '';
  backInput.value = '';
  frontInput.focus();
  setFormMessage(`"${result.card.front}" 카드를 추가했습니다.`, 'success');
}

// F4: 카드 삭제 이벤트 처리
function handleDeleteCard(card) {
  const confirmed = window.confirm(`"${card.front}" 카드를 정말 삭제할까요?`);
  if (!confirmed) {
    return;
  }

  cards = deleteCard(cards, card.id);
  saveCards(cards);
  renderCards();
  setFormMessage(`"${card.front}" 카드를 삭제했습니다.`, 'success');
}

// 이벤트 연결 및 초기 화면 표시
addCardForm.addEventListener('submit', handleAddCard);
searchInput.addEventListener('input', renderCards);
renderCards();
