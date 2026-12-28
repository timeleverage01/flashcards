// ESLint 설정 (flat config, ESLint 10)
// js-style.md·security.md 규칙 중 "기계가 판정할 수 있는 것"을 옮겨 왔다.
import js from '@eslint/js';
import globals from 'globals';

export default [
  // 1) 검사하지 않을 폴더
  { ignores: ['node_modules/', 'coverage/'] },

  // 2) ESLint 추천 규칙: 선언 안 한 변수, 안 쓰는 변수, 도달 불가 코드 등 "거의 확실한 버그"
  js.configs.recommended,

  // 3) 브라우저에서 돌아가는 코드 (src/)
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser },
    rules: {
      // ── js-style.md에서 옮긴 규칙 ──
      'no-var': 'error',                                   // var 금지
      'prefer-const': 'error',                             // 재할당 없으면 const
      'max-lines-per-function': ['warn', { max: 30, skipBlankLines: true, skipComments: true }],
      eqeqeq: ['error', 'always'],                         // == 대신 ===

      // ── security.md에서 옮긴 규칙 ──
      'no-eval': 'error',
      'no-implied-eval': 'error',                          // setTimeout('문자열') 같은 숨은 eval
      'no-new-func': 'error',                              // new Function(...)
      'no-restricted-syntax': ['error', {
        selector: "AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]",
        message: 'innerHTML/outerHTML 대신 textContent 또는 createElement를 쓰세요. (XSS 방지)',
      }],
    },
  },

  // 4) 순수 로직 파일만: 인자와 인자의 속성을 바꾸지 않는다 (불변)
  //    app.js는 DOM 요소를 인자로 받아 내용을 바꾸는 게 정상이므로 제외한다.
  {
    files: ['src/cards.js'],
    rules: { 'no-param-reassign': ['error', { props: true }] },
  },

  // 5) Node.js에서 돌아가는 코드 (테스트, 훅, 설정 파일)
  {
    files: ['test/**/*.js', '.agents/hooks/*.mjs', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.node },
  },
];
