---
trigger: glob
globs: "src/**/*.js"
description: "src 폴더 JavaScript 작성 규칙"
---
# JS 스타일
기계로 판정할 수 있는 규칙(var 금지, const 우선, ===, 함수 30줄, cards.js 인자 불변)은
eslint.config.js가 검사한다. 코드를 고친 뒤 npm run lint 를 실행하고 오류를 0개로 만든다.
린트 오류를 eslint-disable 주석이나 설정 변경으로 숨기지 않는다.

린터가 판정할 수 없는 규칙:
- 함수는 한 가지 일만 한다. 이름만 보고 하는 일을 알 수 있게 짓는다.
- src/cards.js에서 배열을 바꿀 때 push/splice 대신 새 배열을 반환한다 (린터는 메서드 호출로 바꾸는 것까지는 못 잡는다).
- export 함수 위에는 한 줄 한국어 주석으로 역할을 쓴다.
