#!/usr/bin/env node
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FROZEN_SKILL_SHA256 = "c81c76946bc227c77b97ba831cf0a8c01442242b3831aefaf3c00a88ea7531a4";
const FROZEN_RUBRIC_SHA256 = "1c17bed77dfb1f1cd6dc5d1125d520765bb536f0608fd40fcddf0175a615ae61";

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

const skillFile = path.join(root, "skills", "orchestrate", "SKILL.md");
const rubricFile = path.join(root, "skills", "orchestrate", "references", "review-rubric.md");
const pluginFile = path.join(root, "plugin.json");
const pkgFile = path.join(root, "package.json");

assert.equal(sha256(skillFile), FROZEN_SKILL_SHA256, "SKILL.md must match frozen SHA-256 byte-for-byte");
assert.equal(sha256(rubricFile), FROZEN_RUBRIC_SHA256, "review-rubric.md must match frozen SHA-256 byte-for-byte");

const skillRaw = fs.readFileSync(skillFile, "utf8");
const rubricRaw = fs.readFileSync(rubricFile, "utf8");

const skillLines = skillRaw.split("\n");
if (skillLines.at(-1) === "") skillLines.pop();
const rubricLines = rubricRaw.split("\n");
if (rubricLines.at(-1) === "") rubricLines.pop();

assert.equal(skillLines.length, 105, "SKILL.md expected 105 lines");
assert.equal(rubricLines.length, 77, "review-rubric.md expected 77 lines");
assert.ok(Buffer.byteLength(skillRaw, "utf8") <= 46080, "SKILL.md must fit single-read 45 KiB limit");

const fm = skillRaw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
assert.ok(fm, "SKILL.md must begin with valid YAML frontmatter");
assert.match(fm[1], /^name:\s*orchestrate\s*$/m, "SKILL.md name must match parent directory 'orchestrate'");
assert.match(fm[1], /Don't use for trivial/i, "SKILL.md description must include negative triggers");

const bodyBytes = Buffer.byteLength(fm[2], "utf8");
assert.ok(bodyBytes <= 24000, `SKILL.md body (${bodyBytes} B) must stay <= 24,000 B`);

const bannedSkillTokens = [
  "Completed:",
  "Session:",
  'TimerCondition: "any"',
  ".tmp-",
  "Agy-Context-Saver",
  "Agy-Squad",
  "agy-context"
];
for (const tok of bannedSkillTokens) {
  assert.ok(!skillRaw.includes(tok), `SKILL.md must not contain retired/coupled token: ${tok}`);
  assert.ok(!rubricRaw.includes(tok), `review-rubric.md must not contain retired/coupled token: ${tok}`);
}

const plugin = JSON.parse(fs.readFileSync(pluginFile, "utf8"));
const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
assert.equal(plugin.$schema, "https://antigravity.google/schemas/v1/plugin.json");
assert.equal(plugin.name, "agy-orchestrator");
assert.equal(plugin.name, pkg.name);
assert.equal(plugin.version, pkg.version);
assert.equal(plugin.displayName, "Agy-Orchestrator");
assert.equal(typeof plugin.repository, "string");
assert.ok(plugin.repository.startsWith("https://"));
assert.equal(plugin.suggestedPrompts.length, 3);

const logoSvg = fs.readFileSync(path.join(root, plugin.logo), "utf8");
assert.match(logoSvg, /viewBox="0 0 128 128"/, "assets/logo.svg must be 1:1 128x128");

console.log(`Skill conformance verified (SKILL.md ${skillLines.length}L / ${bodyBytes}B body; review-rubric.md ${rubricLines.length}L)`);
