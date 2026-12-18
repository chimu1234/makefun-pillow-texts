// Writes the pillow midnight-text entry to the output directory
// ($MAKEFUN_OUTPUT_DIR, else /output) as entry.txt. No network, no input files.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "12:00 a.m. You told your mum 'lights out,' hid your hot, buzzing phone under me, and I'm texting through my own stuffing.";

const MAX_CHARS = 140;

function main(): void {
  const chars = [...ENTRY].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`entry is ${chars} characters, gate is 1-${MAX_CHARS}`);
  }
  if (ENTRY.trim().length === 0 || ENTRY !== ENTRY.trim()) {
    throw new Error("entry must not be whitespace-only or have leading/trailing whitespace");
  }
  if (!ENTRY.endsWith(".")) {
    throw new Error("entry must end with a period");
  }
  if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
    throw new Error("entry must be one line with no newline or control characters");
  }
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const file = join(dir, "entry.txt");
  try {
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(file, ENTRY, "utf8");
  } catch {
    // Read-only output directory: nothing more we can do, exit cleanly.
    return;
  }
  const written = readFileSync(file, "utf8");
  if (written !== ENTRY) {
    throw new Error("verify-after-write failed: entry.txt does not match entry text");
  }
  if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
    throw new Error("verify-after-write failed: entry.txt byte length does not match entry");
  }
}

main();
