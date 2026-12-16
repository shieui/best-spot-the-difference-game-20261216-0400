// Second Glance — entrypoint.
// Copies the static game and its screenshots into the output directory, then
// writes dossier.json with the vendored make.fun dossier builder.
// Node 22 standard library only; no external binaries are invoked.
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Recursively copy one source tree into the output, visiting entries in sorted
// order so repeated runs lay the tree down identically. Directories we create
// inside the output get mode 0755 and every file we write gets 0644; the
// output root itself is never chmodded (it may be a mount owned by root).
function copyTree(sourceDir: string, targetDir: string): number {
  mkdirSync(targetDir, { recursive: true });
  chmodSync(targetDir, 0o755);
  let copied = 0;
  const names = readdirSync(sourceDir).sort();
  for (const name of names) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    const info = lstatSync(from);
    if (info.isSymbolicLink()) throw new Error(`refusing to copy symlink: ${from}`);
    if (info.isDirectory()) {
      copied += copyTree(from, to);
    } else if (info.isFile()) {
      copyFileSync(from, to);
      chmodSync(to, 0o644);
      copied += 1;
    }
  }
  return copied;
}

// Fail before copying anything when the entry is malformed: the game page
// must exist and screenshots must be 3-4 images inside the size cap.
function preflight(): void {
  const indexPage = join(repoDir, 'game', 'index.html');
  if (!existsSync(indexPage) || lstatSync(indexPage).size === 0) {
    throw new Error('game/index.html is missing or empty');
  }
  const shots = readdirSync(join(repoDir, 'screenshots'))
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`expected 3-4 screenshots, found ${shots.length}`);
  }
  for (const name of shots) {
    const size = lstatSync(join(repoDir, 'screenshots', name)).size;
    if (size > 262144) throw new Error(`screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
  }
}

function main(): void {
  preflight();
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
  const shotFiles = copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);

  // Read the dossier back and sanity-check it before declaring success: it
  // must parse, carry the expected schema, and hash stably for the log.
  const parsed = JSON.parse(new TextDecoder().decode(dossier)) as { schema?: string };
  if (parsed.schema !== 'makefun/dossier/v1') {
    throw new Error(`unexpected dossier schema: ${String(parsed.schema)}`);
  }
  const digest = createHash('sha256').update(dossier).digest('hex').slice(0, 16);
  console.log(`second-glance: dossier schema ok, sha256[0:16]=${digest}, ${dossier.length} bytes`);

  console.log(
    `second-glance: copied ${gameFiles} game file(s) and ${shotFiles} screenshot(s) ` +
      `to ${relative(process.cwd(), outputDir) || outputDir}; dossier.json written`,
  );
}

main();
