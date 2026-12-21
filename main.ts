// Hand-in program for The Clockmaker's Last Hour.
//
// The grader runs this file with plain Node from some other working
// directory, the repository read-only and /output writable. So paths hang
// off this file's own location, never the cwd, and /output itself is
// furniture: clear what sits inside it, never remove the mount point.
//
// The entry that lands in the output is the playable game under game/,
// the four screenshots under screenshots/, and dossier.json written by the
// vendored kit library from those two trees. Files copy in sorted order
// with fixed permission bits, so two runs write byte-identical trees.

import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The same caps the scorer hands to buildDossier for this bounty, so a
// local run fails exactly where the gate would.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Empty a directory without touching the directory itself: the output
// mount refuses to be deleted or chmodded, only its children are fair game.
function clearInside(dir: string): void {
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Copy one tree recursively, visiting entries in name order so the result
// never depends on filesystem enumeration order. Directories end up 0755
// and files 0644 however the repository was checked out.
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  chmodSync(to, 0o755);
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyTree(src, dst);
    else {
      copyFileSync(src, dst);
      chmodSync(dst, 0o644);
    }
  }
}

function main(): void {
  // Refuse to hand in an empty shell: the entry needs its index page and
  // at least the cover screenshot.
  for (const required of ['game/index.html', 'screenshots/1-room.jpg']) {
    if (!existsSync(join(repoRoot, required))) {
      throw new Error(`missing ${required} — refusing to hand in an incomplete entry`);
    }
  }
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  clearInside(outputDir);
  copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, DOSSIER_CAPS));
  console.log('The Clockmaker\'s Last Hour handed in: game/, screenshots/, dossier.json');
}

main();
