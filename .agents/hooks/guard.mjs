// PreToolUse 훅: 위험한 터미널 명령을 실행 전에 차단한다.
// 입력(stdin): 도구 호출 정보 JSON / 출력(stdout): 결정 JSON
let input = '';
for await (const chunk of process.stdin) input += chunk;

const BLOCKED = [
  { pattern: /rm\s+-rf|Remove-Item\s.*-Recurse/i,  reason: '재귀 삭제 명령은 금지입니다.' },
  { pattern: /git\s+push/i,                        reason: 'git push는 사람이 직접 합니다.' },
  { pattern: /npm\s+(i|install)\s+(-g|--global)/i, reason: '전역 패키지 설치는 금지입니다.' },
  { pattern: /(>|Set-Content|Out-File|sed\s+-i).*test.{1,2}[\w.-]+\.test\.js/i,
    reason: '테스트 파일은 터미널로도 수정하지 않습니다.' },
  { pattern: /(>|Set-Content|Out-File|sed\s+-i).*eslint\.config\.js/i,
    reason: '린트 설정은 사람만 바꿉니다.' },
];

const hit = BLOCKED.find(b => b.pattern.test(input));
console.log(JSON.stringify(hit ? { decision: 'deny', reason: hit.reason } : { decision: 'allow' }));
