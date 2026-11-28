import { buildDossier } from './vendor/makefun-game.ts';
import { copyFileSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  throw new Error(`[makefun hand-in] ${message}`);
}

function isSameOrNested(candidate, parent) {
  const distance = relative(parent, candidate);
  return distance === '' || (distance !== '..' && !distance.startsWith(`..${'/'}`) && !isAbsolute(distance));
}

function requireDirectory(path, label) {
  let details;
  try {
    details = lstatSync(path);
  } catch {
    fail(`${label} is missing: ${path}`);
  }
  if (!details.isDirectory()) fail(`${label} is not a directory: ${path}`);
}

function copyRegularTree(source, destination) {
  requireDirectory(source, 'source directory');
  mkdirSync(destination, { recursive: true });
  let copied = 0;

  function walk(from, to) {
    const entries = readdirSync(from, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const input = join(from, entry.name);
      const output = join(to, entry.name);
      const details = lstatSync(input);
      if (details.isDirectory()) {
        mkdirSync(output, { recursive: true });
        walk(input, output);
      } else if (details.isFile()) {
        copyFileSync(input, output);
        copied += 1;
      } else {
        fail(`refusing non-regular file: ${input}`);
      }
    }
  }

  walk(source, destination);
  return copied;
}

function main() {
  const moduleDirectory = dirname(fileURLToPath(import.meta.url));
  const packageRoot = resolve(process.env.MAKEFUN_BOT_DIR || moduleDirectory);
  const outputDirectory = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
  const gameDirectory = join(packageRoot, 'game');
  const screenshotsDirectory = join(packageRoot, 'screenshots');

  if (outputDirectory === packageRoot) fail('output directory must differ from the package root');
  if (isSameOrNested(outputDirectory, gameDirectory)) fail('output directory may not be inside game/');
  if (isSameOrNested(outputDirectory, screenshotsDirectory)) fail('output directory may not be inside screenshots/');

  requireDirectory(packageRoot, 'package root');
  let outputDetails;
  try {
    outputDetails = lstatSync(outputDirectory);
  } catch {
    outputDetails = null;
  }
  if (outputDetails !== null && !outputDetails.isDirectory()) fail(`output path is not a directory: ${outputDirectory}`);
  mkdirSync(outputDirectory, { recursive: true });

  const copied = copyRegularTree(gameDirectory, join(outputDirectory, 'game'))
    + copyRegularTree(screenshotsDirectory, join(outputDirectory, 'screenshots'));
  const dossier = buildDossier(outputDirectory, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDirectory, 'dossier.json'), dossier);
  console.log(`Copied ${copied} files; dossier.json is ${dossier.byteLength} bytes.`);
}

main();
