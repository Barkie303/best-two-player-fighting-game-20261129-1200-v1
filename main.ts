// Rooftop Rumble hand-in (Node 22, standard library only): copy
// game/ and screenshots/ from beside this file to /output and write
// /output/dossier.json with the vendored make.fun game library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the bytes, the
// rest refuse an entry the scorer would refuse, so passing them here
// makes a local run fail exactly where the grader would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of quickRefusals(outDir)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// A short pre-flight list of the plain refusals, so a local run
// spells out what is wrong instead of echoing buildDossier's first stop.
function quickRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  let gameFiles = 0;
  let gameBytes = 0;
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      gameFiles += 1;
      if (st.isDirectory()) walk(p);
      else gameBytes += st.size;
    }
  };
  try {
    walk(gameDir);
  } catch {
    found.push('game/ cannot be read');
    return found;
  }
  if (gameFiles > 993) found.push(`game/ holds ${gameFiles} entries (max 993)`);
  if (gameBytes > 50331648) found.push(`game/ is ${gameBytes} bytes (max 50331648)`);
  if (!existsSync(join(gameDir, 'index.html'))) found.push('game/index.html is missing');
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('screenshots/ is missing');
    return found;
  }
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length === 0) found.push('screenshots/ holds no image');
  if (shots.length > 4) found.push(`screenshots/ holds ${shots.length} images (max 4)`);
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) found.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
    const head = readFileSync(join(shotsDir, name), { flag: 'r' }).subarray(0, 3);
    const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e;
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) found.push(`screenshots/${name} is neither PNG nor JPEG`);
  }
  return found;
}
