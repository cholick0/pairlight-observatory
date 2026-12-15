// Pairlight Observatory — hand-in program for the make.fun
// best-spot-the-difference-game-20261215-0400 bounty (Node 22, stdlib only).
//
// The game itself is the static site in game/ (offline, no network requests).
// This program copies game/ and screenshots/ beside this file into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output in the grader) and writes
// dossier.json there with the vendored make.fun library, which is the summary
// the judge reads.
//
// The output directory may be a mounted volume, so it is never deleted or
// recreated: stale entries inside it are cleared one by one instead.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
// Clear stale entries in sorted order so repeated runs behave identically
// regardless of the filesystem's directory listing order.
for (const name of readdirSync(out).sort()) {
  rmSync(join(out, name), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const shotNames = existsSync(join(out, 'screenshots'))
  ? readdirSync(join(out, 'screenshots')).sort()
  : [];
if (shotNames.length === 0) {
  console.error('no screenshots were copied; the dossier would have no cover image');
  process.exitCode = 1;
} else {
  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(
      `Pairlight Observatory handed in: game + ${shotNames.length} screenshots ` +
      `(${shotNames.join(', ')}) + dossier.json (${dossier.length} bytes) -> ${out}`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      // Report the refusal with the caps that were in force so a local run
      // shows exactly which limit to fix before submitting.
      console.error(`dossier refused: ${err.message}`);
      console.error(`caps in force: ${JSON.stringify(caps)}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
