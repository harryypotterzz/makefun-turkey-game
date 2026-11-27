// Gobble Dash — hand-in program (Node 22, standard library only).
//
// The game is plain static files under game/ (index.html plus its ES modules:
// no library, no build step, no network request), and this program hands it
// in: it copies game/ and screenshots/ from beside this file into the output
// directory and writes output/dossier.json with the vendored make.fun
// library, the summary the judge reads.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice in the grader and both runs must write the same
// bytes, so it does nothing time- or order-dependent: a plain recursive copy
// and a dossier built from the copied files.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly instead of handing in a broken entry: without the page there
// is no game, and a dossier built from an empty copy would only waste a grade.
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing — nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's caps, as the scorer states them: the dossier text is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, and game/ holds at most 993
// files totalling 48 MiB with no path over 1000 bytes. game/, screenshots/
// and dossier.json share /output's own cap of 1000 entries and 64 MiB, so
// the entry is kept well inside every one of those limits.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
