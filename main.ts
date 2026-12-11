import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";

// Revised entry line: exact quantities for the two sauce ingredients, the
// elevating trick named precisely (caramelizing the miso in butter until
// toffee-dark), and a sensory finish instead of a generic "tastes expensive".
const LINE =
  "Caramelize 2 tbsp white miso in 3 tbsp butter till toffee-dark, toss hot spaghetti with pasta water till glossy: salty-sweet umami, chef's-counter rich.";

// The three named ingredients and the trick the line must keep.
const REQUIRED_TERMS = ["white miso", "butter", "spaghetti", "Caramelize"];

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

// Gate: 1-160 characters (counted as Unicode code points, as the scorer
// counts characters), single line, non-blank, no control characters, no
// leading/trailing whitespace, and every required term present.
const charCount = [...LINE].length;
if (LINE.trim().length === 0) fail("line is blank");
if (charCount < 1 || charCount > 160) {
  fail(`line is ${charCount} characters, outside 1-160`);
}
if (LINE !== LINE.trim()) fail("line has leading or trailing whitespace");
for (const ch of LINE) {
  const code = ch.codePointAt(0) ?? 0;
  if (code < 0x20 || code === 0x7f) {
    fail(`line contains control character U+${code.toString(16)}`);
  }
}
for (const term of REQUIRED_TERMS) {
  if (!LINE.includes(term)) fail(`line does not name "${term}"`);
}

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, LINE, "utf8");

// Read-back verification: bytes on disk must be exactly the UTF-8 encoding
// of the line — same byte length, same content, no trailing newline.
const expected = Buffer.from(LINE, "utf8");
const written = readFileSync(OUTPUT_PATH);
if (written.length !== expected.length) {
  fail(`read-back is ${written.length} bytes, expected ${expected.length}`);
}
if (!written.equals(expected)) fail("read-back bytes differ from the entry line");

console.log(`wrote ${charCount} characters (${expected.length} bytes) to ${OUTPUT_PATH}`);
