// Stop 훅: 에이전트가 "다 했다"고 멈추려 할 때 테스트와 린트를 돌려 본다.
// 하나라도 실패하면 멈추지 못하게 하고(continue) 실패 내용을 알려준다. 최대 3번까지만.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 훅 실행 시 작업 디렉터리(.agents/)와 무관하게 프로젝트 루트 기준으로 실행한다
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
process.chdir(ROOT);

const COUNTER = '.agents/hooks/.stop-retries';
const MAX_RETRIES = 3;
const ESLINT = 'node_modules/eslint/bin/eslint.js';

const CHECKS = [
  { name: 'npm test', args: ['--test'] },
  { name: 'npm run lint', args: [ESLINT, '.'], skipIf: () => !fs.existsSync(ESLINT) },
];

// 검사 하나를 실행해서, 실패하면 출력 끝부분을 돌려준다 (성공이면 null)
function runCheck(check) {
  if (check.skipIf?.()) return null;           // ESLint를 아직 설치 안 했으면 건너뜀
  try {
    execFileSync(process.execPath, check.args, { stdio: 'pipe', timeout: 60_000 });
    return null;
  } catch (err) {
    const output = (err.stdout?.toString() ?? '') + (err.stderr?.toString() ?? '');
    return `## ${check.name} 실패\n` + output.slice(-1200);
  }
}

const retries = fs.existsSync(COUNTER) ? Number(fs.readFileSync(COUNTER, 'utf8')) : 0;
const failures = CHECKS.map(runCheck).filter(Boolean);

if (failures.length === 0 || retries >= MAX_RETRIES) {
  fs.rmSync(COUNTER, { force: true });           // 통과 또는 한도 도달 → 멈춰도 됨 (사람에게 넘김)
  console.log('{}');
} else {
  fs.writeFileSync(COUNTER, String(retries + 1));
  console.log(JSON.stringify({
    decision: 'continue',
    reason: `검사가 실패했습니다 (재시도 ${retries + 1}/${MAX_RETRIES}). `
      + '테스트 파일과 eslint.config.js는 고치지 말고, eslint-disable 주석도 쓰지 말고 코드를 수정하세요.\n'
      + failures.join('\n'),
  }));
}
