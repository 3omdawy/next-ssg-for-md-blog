/**
 * Fails when any single built chunk is larger than its limit (gzipped).
 */
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const DIR = ".next/static";
const LIMITS_KB = { ".js": 300, ".css": 100 };

if (!fs.existsSync(DIR)) {
  console.error(`${DIR} not found. Run "npm run build" first.`);
  process.exit(1);
}

let failed = false;
const largest = {};

for (const entry of fs.readdirSync(DIR, { recursive: true, withFileTypes: true })) {
  const ext = path.extname(entry.name);
  if (!entry.isFile() || !(ext in LIMITS_KB)) continue;

  const file = path.join(entry.parentPath, entry.name);
  const kb = gzipSync(fs.readFileSync(file)).length / 1024;
  if (kb > (largest[ext]?.kb ?? 0)) largest[ext] = { file, kb };
  if (kb > LIMITS_KB[ext]) {
    console.error(`Too large: ${file} is ${kb.toFixed(1)} KB (limit ${LIMITS_KB[ext]} KB)`);
    failed = true;
  }
}

for (const [ext, { file, kb }] of Object.entries(largest)) {
  console.log(`Largest ${ext}: ${file}, ${kb.toFixed(1)} KB of ${LIMITS_KB[ext]} KB`);
}
process.exit(failed ? 1 : 0);
