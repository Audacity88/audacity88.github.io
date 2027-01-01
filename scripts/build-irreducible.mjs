import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = join(root, 'apps/irreducible');
const built = join(app, 'dist');
const dest = join(root, 'public/irreducible');

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed in ${cwd}`);
  }
}

if (!existsSync(join(app, 'package-lock.json'))) {
  throw new Error('apps/irreducible/package-lock.json is required');
}

run('npm', ['ci'], app);
run('npm', ['run', 'build'], app);

if (!existsSync(join(built, 'index.html'))) {
  throw new Error('Irreducible build did not produce dist/index.html');
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(built, dest, { recursive: true });
