# Flashcards — 라이트너 단어 암기 카드 웹 앱

영어 단어와 뜻을 앞뒤로 적은 카드를 만들고, **라이트너 학습법**으로 복습 주기를 자동 관리하는 가벼운 웹 앱입니다.  
**스펙 주도 개발(SDD)** · **테스트 주도 개발(TDD)** · **에이전트 하네스(규칙 · 스킬 · 훅 · ESLint)** 를 적용해, 실행용 외부 라이브러리 없이 순수 HTML / CSS / JavaScript와 브라우저 기본 기능(`localStorage`)만으로 동작하도록 구성했습니다.

---

## 주요 기능

- **학습 모드 (`F5 ~ F10`)**
  - 오늘 복습할 카드(미졸업 & 복습 예정일이 오늘 이하)를 **상자 번호가 낮은 순**으로 정렬해 표시
  - 카드 클릭 또는 키보드(`Enter` / `Space`)로 앞면(영어 단어) ↔ 뒷면(뜻) 뒤집기
  - 카드를 뒤집기 전에도 **`알아요` / `몰라요`** 선택 가능
  - **라이트너 규칙**: 상자 `1~5`, 복습 간격 **`1, 2, 4, 7, 14일`**
    - `알아요`: 상자 `+1` 승급, 상자 `5`에서 맞히면 **졸업(완전 암기)** 처리
    - `몰라요`: 상자 `1`로 초기화 후 **오늘 마지막에 1회 재복습**, 재복습에서도 `몰라요`면 `오늘 + 1일`로 연기
  - 학습 완료 시 `"오늘 복습할 카드가 없습니다."` 안내 및 마지막 처리 피드백 표시
- **카드 관리 (`F1, F2, F4, F9, F11, F12, F13`)**
  - 새 카드 추가 (앞뒤 공백 제거, 빈 입력 방지, 대소문자 무시 중복 차단)
  - 카드 삭제 (확인창 표시 후 삭제)
  - 학습 중 / 졸업한 카드 보기 토글
  - 실시간 카드 검색 (앞면 영어 단어 또는 뒷면 한글 뜻 부분 일치)
  - **상자별 카드 수 통계** (`상자 1: N장` ~ `상자 5: N장`, 학습 중 카드 기준 실시간 갱신)
  - 첫 방문 시 체험용 예시 카드 3장(`orange`, `book`, `serendipity`) 자동 생성
  - 손상된 `localStorage` 데이터 안전 복구

*(참고: `F3` 카드 수정 / `AC8`은 명세서에 정의되어 있으며 추후 구현 예정입니다.)*

---

## 폴더 구조

```text
flashcards/
├── index.html                  # 화면 뼈대 (학습 모드 / 카드 관리 탭)
├── style.css                   # 스타일 및 반응형 레이아웃 ([hidden] 보호 포함)
├── src/
│   ├── cards.js                # 순수 로직 (DOM, localStorage 접근 금지)
│   ├── app.js                  # 화면 제어 (DOM 조작, 이벤트, localStorage)
│   └── lint-lab.js             # ESLint 규칙 점검 실습용 파일
├── test/
│   ├── cards.test.js           # 카드 기본·저장·예시·손상 복구 테스트 (9개)
│   ├── grade.test.js           # 라이트너 채점·졸업·불변성 테스트 (7개)
│   ├── search.test.js          # 검색 필터 테스트 (4개)
│   └── box-counts.test.js      # 상자별 통계 테스트 (2개)
├── SPEC.md                     # 프로젝트 명세서 (유일한 기준, F1~F13 / AC1~AC19)
├── AGENTS.md                   # 에이전트 작업 규칙 및 완료의 정의(DoD)
├── eslint.config.js            # ESLint 10 flat config 설정
├── package.json                # npm 스크립트 및 devDependencies
├── .gitignore                  # node_modules, .env, .stop-retries 등 제외
├── .agents/
│   ├── rules/
│   │   ├── security.md         # always_on: innerHTML/eval/비밀값 금지
│   │   ├── js-style.md         # glob(src/**/*.js): JS 스타일 및 불변성 원칙
│   │   └── commit-message.md   # model_decision: 커밋 메시지 형식 규칙
│   ├── skills/
│   │   └── add-feature/
│   │       └── SKILL.md        # /add-feature 5단계 기능 추가 표준 절차
│   ├── hooks.json              # PreToolUse / Stop 훅 연결 설정
│   └── hooks/
│       ├── guard.mjs           # 위험 터미널 명령(rm -rf, git push 등) 차단
│       └── stop-check.mjs      # 작업 완료 전 npm test + eslint 자동 검수
└── D7-SDD-TDD-기반코드분석보고서.pdf  # 스펙·테스트·코드 종합 분석 보고서
```

---

## 시작하기

### 1. 개발 도구 설치 (최초 1회)
실행용 라이브러리(`dependencies`)는 없으며, 린트 검사에 필요한 개발 도구(`devDependencies`: `eslint`, `@eslint/js`, `globals`)만 설치합니다.

```bash
npm install
```

### 2. 테스트 및 린트 실행

```bash
npm test          # Node.js 기본 테스트 실행 (node --test, 총 22개)
npm run lint      # ESLint 코드 규칙 검사
npm run lint:fix  # 자동 수정 가능한 린트 오류 수정
npm run check     # 테스트와 린트를 한 번에 실행
```

### 3. 브라우저에서 실행
정적 웹 서버로 현재 폴더를 띄운 뒤 브라우저에서 열어 사용합니다.

```bash
npx serve .
```

---

## 에이전트 하네스 구성

- **규칙 (`.agents/rules/`)**:
  - `security.md` (`always_on`): XSS 방지(`innerHTML` 금지, `textContent`/`createElement` 사용), `eval()` 금지, 비밀 값 금지
  - `js-style.md` (`glob: src/**/*.js`): 린터에 위임 가능한 규칙과 수동 규칙(단일 책임, 새 배열 반환, 한 줄 한국어 주석) 분리
  - `commit-message.md` (`model_decision`): `<종류>: <요약>` 형식, 한국어 50자 이내, 마침표 없음
- **스킬 (`.agents/skills/add-feature/SKILL.md`)**: 명세 승인 → 테스트 먼저(실패 확인) → 구현 및 `npm run check` → 브라우저 AC 확인·스크린샷 → 표 형식 보고
- **훅 (`.agents/hooks.json` & `.agents/hooks/`)**:
  - `command-guard` (`PreToolUse`): `node hooks/guard.mjs`로 위험 명령(`rm -rf`, `git push`, 전역 설치, `test/`·`eslint.config.js` 터미널 수정) 실행 전 차단
  - `checks-before-stop` (`Stop`): `node hooks/stop-check.mjs`로 프로젝트 루트 기준 `npm test`와 `eslint` 자동 검수 (최대 3회 재시도)

> **참고 (훅 경로 동작 원리)**: Antigravity는 훅 명령을 `hooks.json`이 있는 `.agents/` 폴더에서 실행하므로, `hooks.json`에는 `hooks/*.mjs` 상대 경로를 쓰고 `stop-check.mjs` 내부에서는 `import.meta.url` 기준으로 프로젝트 루트로 이동(`process.chdir(ROOT)`)합니다.

---

## 지금까지의 주요 작업 이력

1. **프로젝트 기본 설정 및 명세 확정**: `package.json`(ES 모듈, `node --test`), `SPEC.md`(`F1~F12`, `AC1~AC18`, Q1~Q7 확정), `AGENTS.md` 작성
2. **카드 관리 구현 (PR #2)**: `F1`(추가), `F2`(목록), `F4`(삭제 확인창), `F11`(자동 저장·예시 카드), `F12`(검색) 및 단위 테스트(`cards.test.js`, `search.test.js`)
3. **학습 모드 완성 (PR #4)**: `F5~F10`(`addDays`, `gradeCard`, `getDueCards`, 뒤집기, 1회 재복습, 졸업 보기), CSS `[hidden]` 버그 및 빈 상태 피드백 수정, 브라우저 AC 검증
4. **종합 분석 보고서 작성**: `D7-SDD-TDD-기반코드분석보고서.pdf` (28페이지)
5. **에이전트 하네스 구축**: `.agents/rules/`(3종), `eslint.config.js`, `npm run lint`/`check`, `innerHTML` 제거 및 `max-lines-per-function` 경고 리팩토링, `test/grade.test.js`(7개), `.gitignore`, `/add-feature` 스킬
6. **상자별 카드 수 통계 추가**: `/add-feature` 절차로 `F13`/`AC19` 명세 → `test/box-counts.test.js`(실패 확인) → `getBoxCounts` 및 UI 구현 → 브라우저 검증
7. **훅 구축 및 경로 버그 수정**: `guard.mjs`, `stop-check.mjs`, `hooks.json` 생성 후 `.agents/` 작업 디렉터리 기준 경로 및 루트 `process.chdir` 보정 검증 완료

---

## 설계 문서

- **[SPEC.md](SPEC.md)**: 기능 목록(`F1~F13`), `Card` 데이터 모델, 규칙과 예외, 완료 기준(`AC1~AC19`)
- **[AGENTS.md](AGENTS.md)**: 폴더 역할 분리, 테스트/린트 보호 규칙, 완료의 정의(DoD)
