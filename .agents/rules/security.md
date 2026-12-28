---
trigger: always_on
description: "웹 보안 기본 규칙"
---
# 보안 규칙
- 사용자가 입력한 문자열을 화면에 넣을 때 innerHTML을 쓰지 않는다. textContent 또는 createElement를 쓴다. (XSS 방지)
- eval(), new Function()을 쓰지 않는다.
- API 키 등 비밀 값을 소스 코드에 쓰지 않는다.
