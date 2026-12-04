import {existsSync, mkdirSync, copyFileSync, rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const hold = new URL('../.github/pages-hold/index.html', import.meta.url);
// Keep local previews working. The public Actions artifact must never include app
// bundles or media while the hold marker is present.
if (process.env.GITHUB_ACTIONS === 'true' && existsSync(hold)) {
  const dist = new URL('../dist/', import.meta.url);
  rmSync(dist, {recursive:true, force:true});
  mkdirSync(dist, {recursive:true});
  for (const name of ['index.html','404.html']) copyFileSync(hold, new URL(name, dist));
  copyFileSync(new URL('sw.js', hold), new URL('sw.js', dist));
  console.log('Closed beta: publishing only the holding page and cache retirement worker.');
} else {
  const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
  const result = spawnSync(process.execPath, [vite, 'build', ...process.argv.slice(2)], {stdio:'inherit'});
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
