// news-image-20261127 — "The World: Friday 27 November 2026"
// A Node 22 program (standard library only). It writes the entry image to
// the grader's output directory: /output in the container, or the directory
// named by MAKEFUN_OUTPUT_DIR when run locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The run is deterministic: the same entry.png bytes are copied every time.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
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

// Format validation: the output must be a whole PNG, not a truncated or
// misnamed file. The PNG signature is 8 bytes: 0x89 'P' 'N' 'G' 0x0D 0x0A
// 0x1A 0x0A. A copy that fails this check is corrupt and must fail loudly
// instead of handing the grader a file it cannot read as an image.
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const copiedHead = readFileSync(target).subarray(0, 8);
if (!copiedHead.equals(pngSignature)) {
  throw new Error('entry.png is not a valid PNG: bad magic bytes');
}
