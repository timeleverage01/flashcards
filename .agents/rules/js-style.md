---
trigger: glob
globs: "src/**/*.js"
description: "src 폴더 JavaScript 작성 규칙"
---
# JS 스타일
- const를 기본으로, 재할당이 필요할 때만 let. var 금지.
- 비교는 == 대신 === 를 쓴다.
- 함수는 한 가지 일만 한다. 30줄이 넘으면 나눈다.
- src/cards.js의 함수는 인자를 바꾸지 않는다(불변). 새 객체/배열을 반환한다.
- export 함수 위에는 한 줄 한국어 주석으로 역할을 쓴다.
