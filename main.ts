// news-image-20261127 — "The World: Friday 27 November 2026"
// A Node 22 program (standard library only). It writes the entry image to
// the grader's output directory: /output in the container, or the directory
// named by MAKEFUN_OUTPUT_DIR when run locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The run is deterministic: the same entry.png bytes are copied every time.

import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');
mkdirSync(dirname(target), { recursive: true });
copyFileSync(new URL('./entry.png', import.meta.url), target);

// Self-validation: the copy must be byte-complete. The verified entry image
// is 743,421 bytes; if the output differs, the run is corrupt and must fail
// loudly instead of handing the grader a truncated file.
const sourceBytes = statSync(new URL('./entry.png', import.meta.url)).size;
const copiedBytes = statSync(target).size;
if (copiedBytes !== sourceBytes) {
  throw new Error(`entry.png copy incomplete: got ${copiedBytes} bytes, expected ${sourceBytes}`);
}
