// HomeLedger entrypoint: copies app/ and screenshots/ from this repository
// into the output directory and writes dossier.json with buildDossier
// from vendor/makefun-frontend.ts.
//
// The repository directory is resolved from this file's own URL, never
// from the working directory: the grader runs `node /bot/main.ts` from
// another cwd, so process.cwd() would point at the wrong place.
// The output directory itself is never removed: on the grader it is a
// mount, and removing it fails. Only its children (app/, screenshots/,
// dossier.json) are cleared before each run, so two runs write identical
// bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function clearChild(name: string): void {
  const target = join(outDir, name);
  if (existsSync(target)) {
    rmSync(target, { recursive: true, force: true });
  }
}

mkdirSync(outDir, { recursive: true });
clearChild('app');
clearChild('screenshots');
clearChild('dossier.json');

cpSync(join(repoDir, 'app'), join(outDir, 'app'), { recursive: true });
cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
