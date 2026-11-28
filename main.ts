/* Package our static ES modules and operator screenshots, then write the canonical make.fun dossier. */
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
const source = resolve(process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url)));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
if (source === output || output === join(source, 'game') || output === join(source, 'screenshots')) throw new Error('Output must be a separate packaging directory.');
let copied = 0;
function copyDirectory(from: string, to: string) {
  mkdirSync(to, { recursive: true });
  if (!existsSync(from)) return;
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const input = join(from, entry.name), target = join(to, entry.name);
    if (entry.isDirectory()) copyDirectory(input, target);
    else if (entry.isFile()) { writeFileSync(target, readFileSync(input)); copied++; }
    else throw new Error(`Only regular files are allowed: ${input}`);
  }
}
copyDirectory(join(source, 'game'), join(output, 'game'));
copyDirectory(join(source, 'screenshots'), join(output, 'screenshots'));
const dossier = buildDossier(output, {
  text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`Copied ${copied} files. Wrote ${join(output, 'dossier.json')} (${statSync(join(output, 'dossier.json')).size} bytes).`);
