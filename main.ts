// The Fridge Texts at 3AM — make.fun program/v1 entry.
//
// The text itself lives in entry.txt beside this file, so it can be read
// on its own: a fridge, awake and keeping score, reports the fourth
// post-midnight visit and notes that the cheese has not changed its
// story. Three short beats, the last one doing the work — the owner is
// not hungry for anything in particular, just hoping the contents have
// somehow improved since the previous inspection, and the fridge knows
// it. Dry, slightly needy, and observant in the way only an appliance
// that watches every 3am stare-down can be.
//
// This program only checks the bounty gate and copies the line, byte
// for byte, to the output folder the grader reads. Nothing here is
// random, timed, or fetched: run it twice and the outputs are
// identical, which is what the deterministic-run check wants.
//
// Gate, from the kit's competition.yaml: /output/entry.txt must be
// UTF-8 text of 1 to 160 characters, not only whitespace. Our line is
// 75 characters plus its trailing newline, well inside the limit —
// the fridge, unlike its owner, keeps its visits brief.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// entry.txt sits beside main.ts wherever the repo is checked out, so
// resolve it from this module's own URL rather than the working
// directory, which the sandbox does not promise to keep anywhere in
// particular.
const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.txt");

// Read as UTF-8 text; a decode failure here would mean the file is not
// the plain line we committed, and failing loudly beats writing junk.
const text = readFileSync(sourcePath, "utf8");

// Count characters the way a reader would (code points), not UTF-16
// code units, so an astral character could never sneak past the
// limit. The trailing newline is part of the file, so it counts too.
const charCount = [...text].length;
if (charCount < 1 || charCount > 160) {
  throw new Error(`entry.txt must be 1-160 characters, got ${charCount}`);
}
if (text.trim().length === 0) {
  throw new Error("entry.txt must not be only whitespace");
}

// One text message means one line: reject embedded newlines so the
// message can never quietly grow a second paragraph.
const body = text.replace(/\n$/, "");
if (body.includes("\n") || body.includes("\r")) {
  throw new Error("entry.txt must be a single line");
}

// The grader reads /output/entry.txt; MAKEFUN_OUTPUT_DIR lets the same
// program be test-run into a scratch folder without touching /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");

// A one-line receipt for the run log: where it went and how long it was.
console.log(`wrote ${join(outDir, "entry.txt")} (${charCount} chars)`);
