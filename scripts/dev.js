import { spawn } from 'node:child_process';

const node = process.execPath;
const children = [
  spawn(node, ['server/index.js'], { stdio: 'inherit' }),
  spawn(node, ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0'], { stdio: 'inherit' }),
];

let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (!child.killed) child.kill();
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
for (const child of children) child.once('exit', code => {
  if (!stopping && code !== 0) {
    stop();
    process.exitCode = code || 1;
  }
});
