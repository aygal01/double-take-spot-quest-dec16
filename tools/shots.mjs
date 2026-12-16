// Regenerate screenshots/ from the real game in headless Chrome.
// Usage: node tools/shots.mjs [chrome-binary]
// Serves game/ on a scratch port, loads each ?shot= state, captures 1600x900.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const chrome = process.argv[2] || 'google-chrome';
const port = 18741;
const shots = [
  ['1-harbor-classic.jpg', 'play'],
  ['2-world-map.jpg', 'map'],
  ['3-carnival-blitz.jpg', 'blitz'],
  ['4-reef-versus.jpg', 'versus'],
];

mkdirSync(join(repo, 'screenshots'), { recursive: true });
const server = spawn('node', ['serve.ts', '--port', String(port)], { cwd: repo, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 900));
try {
  for (const [name, shot] of shots) {
    const out = join(repo, 'screenshots', name);
    const res = spawnSync(chrome, [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
      '--window-size=1600,900', '--virtual-time-budget=3500',
      `--screenshot=${out}`, `http://127.0.0.1:${port}/index.html?shot=${shot}`,
    ], { encoding: 'utf8', timeout: 60000 });
    console.log(name, res.status === 0 ? 'ok' : `FAILED ${res.stderr?.slice(0, 300)}`);
  }
} finally {
  server.kill();
}
