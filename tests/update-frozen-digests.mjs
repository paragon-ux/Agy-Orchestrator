#!/usr/bin/env node
/**
 * Recomputes the frozen SHA-256 digests of SKILL.md and review-rubric.md and
 * writes them into scripts/release-preflight.mjs and tests/test-skill-conformance.mjs.
 * Run after an intentional skill or rubric edit: npm run digests:update
 * Review the resulting diff before committing. This script is not shipped in the npm package.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, rel))).digest("hex");

const digests = {
  FROZEN_SKILL_SHA256: sha256("skills/orchestrate/SKILL.md"),
  FROZEN_RUBRIC_SHA256: sha256("skills/orchestrate/references/review-rubric.md")
};
const targets = ["scripts/release-preflight.mjs", "tests/test-skill-conformance.mjs"];

let changed = 0;
for (const rel of targets) {
  const file = path.join(root, rel);
  let text = fs.readFileSync(file, "utf8");
  for (const [name, value] of Object.entries(digests)) {
    const pattern = new RegExp(`(const ${name} = ")[0-9a-f]{64}(")`);
    if (!pattern.test(text)) throw new Error(`${rel}: constant ${name} not found`);
    const next = text.replace(pattern, `$1${value}$2`);
    if (next !== text) {
      console.log(`${rel}: ${name} -> ${value}`);
      changed += 1;
      text = next;
    }
  }
  fs.writeFileSync(file, text);
}
console.log(changed ? `Updated ${changed} digest constant(s).` : "Frozen digests already match.");
