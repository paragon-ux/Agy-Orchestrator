#!/usr/bin/env node
/**
 * Recomputes the frozen SHA-256 digests and line counts of SKILL.md and
 * review-rubric.md and updates scripts/release-preflight.mjs and
 * tests/test-skill-conformance.mjs together after validating both targets
 * (skipping no-op writes).
 * Run after an intentional skill or rubric edit: npm run digests:update
 * Review the resulting diff and update docs/benchmarks.md per ADR-002 before committing.
 * This script is not shipped in the npm package.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readRaw = (rel) => fs.readFileSync(path.join(root, rel));
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const countLines = (buf) => {
  const lines = buf.toString("utf8").split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines.length;
};

const skillBuf = readRaw("skills/orchestrate/SKILL.md");
const rubricBuf = readRaw("skills/orchestrate/references/review-rubric.md");

const digests = {
  FROZEN_SKILL_SHA256: sha256(skillBuf),
  FROZEN_RUBRIC_SHA256: sha256(rubricBuf)
};
const lineCounts = [
  { label: "SKILL.md", count: countLines(skillBuf), re: /(assert\.equal\(skillLines\.length,\s*)\d+(,\s*"SKILL\.md expected )\d+( lines"\);)/ },
  { label: "review-rubric.md", count: countLines(rubricBuf), re: /(assert\.equal\(rubricLines\.length,\s*)\d+(,\s*"review-rubric\.md expected )\d+( lines"\);)/ }
];

const targets = ["scripts/release-preflight.mjs", "tests/test-skill-conformance.mjs"];
const pendingWrites = [];
const logs = [];

for (const rel of targets) {
  const file = path.join(root, rel);
  const original = fs.readFileSync(file, "utf8");
  let text = original;

  for (const [name, value] of Object.entries(digests)) {
    const pattern = new RegExp(`(const ${name} = ")[0-9a-f]{64}(")`);
    if (!pattern.test(text)) throw new Error(`${rel}: constant ${name} not found`);
    const next = text.replace(pattern, `$1${value}$2`);
    if (next !== text) {
      logs.push(`${rel}: ${name} -> ${value}`);
      text = next;
    }
  }

  if (rel === "tests/test-skill-conformance.mjs") {
    for (const { label, count, re } of lineCounts) {
      if (!re.test(text)) throw new Error(`${rel}: line-count assertion for ${label} not found`);
      const next = text.replace(re, `$1${count}$2${count}$3`);
      if (next !== text) {
        logs.push(`${rel}: ${label} expected lines -> ${count}`);
        text = next;
      }
    }
  }

  if (text !== original) {
    pendingWrites.push({ file, text });
  }
}

for (const { file, text } of pendingWrites) {
  fs.writeFileSync(file, text);
}

for (const line of logs) console.log(line);
if (logs.length) {
  console.log(`Updated ${logs.length} frozen lock(s). Remember to update docs/benchmarks.md applicability per ADR-002.`);
} else {
  console.log("Frozen digests and line counts already match.");
}
