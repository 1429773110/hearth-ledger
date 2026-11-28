// Hearth & Ledger — the hand-in program (Node 22, standard library only).
// The site is this repository's app/ folder: plain static files a browser
// opens at app/index.html, its content held in its own files, nothing it
// runs, styles or shows loaded over the network. This program copies app/
// and screenshots/ to the output directory and writes dossier.json there
// with the vendored make.fun library — the summary the judge reads (the
// screenshots, the first load's files and bytes, and the source).
// vendor/makefun-frontend.ts stays exactly as the kit issued it: the
// scorer rebuilds the dossier with its own copy and compares byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.)
// Serve the site itself with `node serve.ts` and open the local address.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer itself applies: at most 4 screenshots of 256 KiB
// each, at most 993 files and directories and 16 MiB in app/, and the
// dossier text capped at 160 KiB. Passing them here means a dossier the
// scorer would refuse is refused here first, with the same words.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
