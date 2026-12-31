#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import { text } from "node:stream/consumers";

const REQUIRED = [
  "package.json",
  "plugin.json",
  "README.md",
  "README.zh-CN.md",
  "README.zh-TW.md",
  "CHANGELOG.md",
  "LICENSE",
  "install.sh",
  "install.ps1",
  "assets/architecture-overview.svg",
  "assets/logo.svg",
  "bin/agy-orchestrator.mjs",
  "scripts/install-register.mjs",
  "skills/orchestrate/SKILL.md",
  "skills/orchestrate/references/review-rubric.md",
  "skills/orchestrate/references/starter-prompt.md",
  "skills/orchestrate/references/nonhuman.md",
  "skills/orchestrate/references/ponytail.md",
  "docs/architecture.md",
  "docs/benchmarks.md",
  "docs/index.md",
  "docs/installation.md",
  "docs/publishing.md",
  "docs/tools.md",
  "docs/workflow.md",
  "docs/assets/architecture-overview.svg",
  "docs/assets/logo.svg",
  "docs/assets/native-vs-orchestrator.svg",
  "docs/assets/orchestrator-benchmark.svg",
  "docs/stylesheets/extra.css"
];

const DENYLIST = [
  "hooks.json",
  "mcp_config.json",
  "mcp/index.js"
];

function validate(packages) {
  assert.ok(
    Array.isArray(packages) && packages.length === 1 && packages[0] && typeof packages[0] === "object",
    "Expected one npm pack JSON package record"
  );
  const entries = packages[0].files;
  assert.ok(Array.isArray(entries) && entries.length > 0, "Expected a nonempty npm pack file list");
  const names = entries.map((entry) => entry?.path);
  assert.ok(names.every((name) => typeof name === "string" && name.length > 0), "Every npm pack file must have a nonempty path");
  assert.equal(new Set(names).size, names.length, "Duplicate package paths");

  const unsafe = names.filter((name) =>
    name.startsWith("/") ||
    name.includes("\\") ||
    name.split("/").some((part) => !part || part === "." || part === "..")
  );
  assert.deepEqual(unsafe, [], `Unsafe package paths: ${unsafe.join(", ")}`);

  const hasBadSubpath = (name) => {
    const lower = name.toLowerCase();
    const parts = lower.split("/");
    const base = parts[parts.length - 1];
    return (
      lower.endsWith(".tgz") ||
      lower.endsWith(".log") ||
      parts.some((p) => ["scratch", "artifacts", "site", ".cache", ".waymark", ".env", ".ds_store"].includes(p)) ||
      DENYLIST.some((d) => d.toLowerCase() === base) ||
      lower === "docs/plans" ||
      lower.startsWith("docs/plans/") ||
      lower === "docs/reviews" ||
      lower.startsWith("docs/reviews/") ||
      lower === "docs/assets/social-preview.png" ||
      lower === "scripts/release-preflight.mjs" ||
      lower === "scripts/check-syntax.mjs"
    );
  };

  const allowed = names.filter((name) =>
    !hasBadSubpath(name) &&
    (name === "package.json" ||
      name === "plugin.json" ||
      name === "README.md" ||
      name === "README.zh-CN.md" ||
      name === "README.zh-TW.md" ||
      name === "CHANGELOG.md" ||
      name === "LICENSE" ||
      name === "install.sh" ||
      name === "install.ps1" ||
      name.startsWith("assets/") ||
      name.startsWith("bin/") ||
      name.startsWith("scripts/") ||
      name.startsWith("skills/") ||
      name.startsWith("docs/"))
  );
  const forbidden = names.filter((name) => !allowed.includes(name) || DENYLIST.includes(name));
  assert.deepEqual(forbidden, [], `Forbidden npm package contents: ${forbidden.join(", ")}`);

  const present = new Set(names);
  for (const file of REQUIRED) {
    assert.ok(present.has(file), `Missing required npm package file: ${file}`);
  }
  return names.length;
}

function selfTest() {
  const fixture = (extra) => [{ files: [...REQUIRED, ...extra].map((p) => ({ path: p })) }];
  assert.equal(validate(fixture(["docs/extra-guide.md"])), REQUIRED.length + 1);
  const badCases = [
    "tests/leaked.mjs",
    "benchmarks/private.json",
    "scratch/trace.log",
    "docs/scratch/leak.md",
    "docs/plans",
    "docs/plans/LEDGER.md",
    "docs/reviews",
    "docs/reviews/audit.md",
    "docs/assets/social-preview.png",
    "scripts/release-preflight.mjs",
    "scripts/check-syntax.mjs",
    "docs/package.tgz",
    "scripts/debug.log",
    "other/private.txt",
    "../outside.txt",
    "hooks.json",
    "mcp_config.json",
    "docs/artifacts/report.md",
    "docs/site/index.html",
    "docs/.cache/db",
    "scripts/.env",
    "scripts/hooks.json"
  ];
  for (const bad of badCases) {
    assert.throws(
      () => validate(fixture([bad])),
      /Forbidden npm package contents|Unsafe package paths/,
      `Expected synthetic package with ${bad} to be rejected`
    );
  }
  assert.throws(
    () => validate([{ files: REQUIRED.filter((p) => p !== "skills/orchestrate/SKILL.md").map((p) => ({ path: p })) }]),
    /Missing required npm package file: skills\/orchestrate\/SKILL\.md/
  );
  console.log(`Package verifier self-test passed (positive + ${badCases.length + 1} negatives)`);
}

if (process.argv[2] === "--self-test") {
  selfTest();
} else {
  const usage = "Usage: node tests/verify-package.mjs [<npm-pack-json> | - | --self-test]";
  assert.ok(process.argv.length === 2 || process.argv.length === 3, usage);
  const useStdin = process.argv.length === 2 || process.argv[2] === "-";
  if (process.argv.length === 2 && process.stdin.isTTY) {
    assert.fail(usage);
  }
  const raw = useStdin ? await text(process.stdin) : fs.readFileSync(process.argv[2], "utf8");
  const packages = JSON.parse(raw);
  console.log(`Package boundary verified (${validate(packages)} files)`);
}
