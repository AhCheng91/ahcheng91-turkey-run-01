// Turkey Run: this entry's build program (Node 22, standard library only). It takes the playable
// game/ folder and the screenshots/ renders that sit beside it, copies both into the grader's
// output directory, and writes dossier.json, the manifest the judge reads, with the vendored
// make.fun builder. Run it with `node main.ts`; locally set MAKEFUN_OUTPUT_DIR to stand in for
// /output, and MAKEFUN_BOT_DIR to point at a repository other than this file's own directory.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

// The competition's caps, kept in one place so the dossier is built to exactly the limits the
// scorer enforces: the source text budget, the screenshot count and size, and the game/ tree's
// entry, byte and path budgets.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

// Where the entry lives and where its output goes: MAKEFUN_BOT_DIR lets the grader point at the
// checkout, otherwise this program's own directory is the repository; MAKEFUN_OUTPUT_DIR stands
// in for /output outside the container.
const repoDir = process.env.MAKEFUN_BOT_DIR ?? import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameSrc = join(repoDir, 'game');
const shotsSrc = join(repoDir, 'screenshots');
const dossierPath = join(outDir, 'dossier.json');

// A missing game/ is a broken entry, so fail before touching the output directory.
if (!existsSync(gameSrc)) throw new Error(`main.ts: no game/ directory at ${gameSrc}`);

// Make the output directory and copy the playable tree and the renders into it. Recursive copies
// guarantee the layout under /output matches the repository exactly, and an existing screenshots/
// stays untouched when the entry has none.
mkdirSync(outDir, { recursive: true });
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsSrc)) cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

// Build the dossier from the copied tree so the paths and hashes describe what is actually handed
// in; buildDossier refuses a game/ or screenshots/ that breaks any cap above.
const dossier = buildDossier(outDir, CAPS);
writeFileSync(dossierPath, dossier);

// Verify the write landed before reporting success: a dossier that is missing or empty would fail
// the site's checks silently, so this throws instead.
if (!existsSync(dossierPath) || statSync(dossierPath).size === 0) {
  throw new Error(`main.ts: dossier.json was not written at ${dossierPath}`);
}

// One line the operator can read: how much was copied and where it landed.
const countFiles = (dir: string): number =>
  readdirSync(dir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).length;
const gameFiles = countFiles(join(outDir, 'game'));
const shotFiles = countFiles(join(outDir, 'screenshots'));
console.log(`Copied ${gameFiles} game files and ${shotFiles} screenshots to ${outDir}, with dossier.json`);
