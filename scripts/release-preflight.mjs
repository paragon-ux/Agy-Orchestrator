#!/usr/bin/env node
/**
 * Non-destructive release metadata and conformance preflight for Agy-Orchestrator.
 * Run from the repository root: node scripts/release-preflight.mjs
 * This script reads files only; it never modifies the user's Antigravity profile.
 */
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_SCHEMA_URL = "https://antigravity.google/schemas/v1/plugin.json";
const MAX_SKILL_BODY_BYTES = 24000;
const FROZEN_SKILL_SHA256 = "c5e876ab1d0b35c466137761d74fe7c0694e1f816d24c1f4f16e457a085203dd";
const FROZEN_RUBRIC_SHA256 = "1c17bed77dfb1f1cd6dc5d1125d520765bb536f0608fd40fcddf0175a615ae61";

const __filename = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(__filename), "..");

function stripTrailingSlashes(s) {
  return String(s || "").replace(/\/+$/, "");
}

export function matchesPackageEntry(relativePath, normalized) {
  if (!normalized) return false;
  if (normalized.includes("*")) {
    const escaped = normalized.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
    const pattern = escaped.replace(/\*\*\/|\*\*|\*/g, (m) =>
      m === "**/" ? "(?:.*/)?" : m === "**" ? ".*" : "[^/]*"
    );
    return new RegExp(`^${pattern}$`).test(relativePath);
  }
  return relativePath === normalized || relativePath.startsWith(`${normalized}/`);
}

export function isPackageFileCovered(relativePath, packageFiles = []) {
  const normalizedTarget = String(relativePath).replace(/\\/g, "/").replace(/^\.\//, "");
  const fileEntries = (packageFiles ?? [])
    .filter((entry) => typeof entry === "string" && entry.trim())
    .map((entry) => {
      const negated = entry.startsWith("!");
      const normalized = stripTrailingSlashes(
        (negated ? entry.slice(1) : entry).replace(/\\/g, "/").replace(/^\.\//, "")
      );
      return { negated, normalized };
    });
  const positiveEntries = fileEntries.filter((entry) => !entry.negated);
  const negativeEntries = fileEntries.filter((entry) => entry.negated);
  return (
    positiveEntries.some((entry) => matchesPackageEntry(normalizedTarget, entry.normalized)) &&
    !negativeEntries.some((entry) => matchesPackageEntry(normalizedTarget, entry.normalized))
  );
}

function sha256File(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

export function runReleasePreflight() {
  const errors = [];
  const warnings = [];

  function readText(relativePath) {
    const target = path.join(root, relativePath);
    try {
      return fs.readFileSync(target, "utf8");
    } catch {
      errors.push(`Required file is missing or unreadable: ${relativePath}`);
      return "";
    }
  }

  function exists(relativePath) {
    return fs.existsSync(path.join(root, relativePath));
  }

  let pkg;
  const pkgText = readText("package.json");
  if (pkgText) {
    try {
      pkg = JSON.parse(pkgText);
    } catch (error) {
      errors.push(`package.json is not valid JSON: ${error.message}`);
    }
  }

  if (pkg) {
    if (pkg.name !== "agy-orchestrator") {
      errors.push(`Expected package name "agy-orchestrator"; found ${JSON.stringify(pkg.name)}.`);
    }
    if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(pkg.version ?? "")) {
      errors.push(`package.json version is not a valid semver release version: ${JSON.stringify(pkg.version)}.`);
    }
    if (typeof pkg.description !== "string" || !pkg.description.trim()) {
      errors.push('package.json must define a non-empty "description".');
    } else if (pkg.description.length > 255) {
      errors.push(`package.json "description" exceeds npm's 255-character limit (${pkg.description.length} chars).`);
    }

    const pluginText = readText("plugin.json");
    if (pluginText) {
      try {
        const pluginManifest = JSON.parse(pluginText);
        if (pluginManifest.$schema !== PLUGIN_SCHEMA_URL) {
          errors.push(`plugin.json "$schema" must be ${JSON.stringify(PLUGIN_SCHEMA_URL)}.`);
        }
        if (pluginManifest.name !== pkg.name) {
          errors.push(`plugin.json name ${JSON.stringify(pluginManifest.name)} does not match package.json name ${JSON.stringify(pkg.name)}.`);
        }
        if (pluginManifest.version !== pkg.version) {
          errors.push(`plugin.json version ${JSON.stringify(pluginManifest.version)} does not match package.json version ${JSON.stringify(pkg.version)}.`);
        }
        if (typeof pluginManifest.displayName !== "string" || !pluginManifest.displayName.trim()) {
          errors.push('plugin.json must define a non-empty "displayName".');
        }
        if (typeof pluginManifest.repository !== "string" || !pluginManifest.repository.startsWith("https://")) {
          errors.push('plugin.json "repository" must be a plain https:// URL string per v1/plugin.json schema.');
        }
        if (
          !Array.isArray(pluginManifest.suggestedPrompts) ||
          pluginManifest.suggestedPrompts.length === 0 ||
          pluginManifest.suggestedPrompts.length > 3 ||
          pluginManifest.suggestedPrompts.some((p) => typeof p !== "string" || !p.trim())
        ) {
          errors.push('plugin.json must define 1-3 non-empty string entries in "suggestedPrompts".');
        }
        const authorName = typeof pluginManifest.author === "string" ? pluginManifest.author : pluginManifest.author?.name;
        if (typeof authorName !== "string" || !authorName.trim()) {
          errors.push('plugin.json must define "author" for Marketplace readiness.');
        } else if (typeof pluginManifest.author === "object" && !pluginManifest.author?.url) {
          warnings.push('plugin.json "author" object omits "url".');
        }
        if (typeof pluginManifest.description === "string" && pluginManifest.description.length > 160) {
          warnings.push(`plugin.json "description" exceeds Marketplace 160-character guideline (${pluginManifest.description.length} chars).`);
        }
        if (typeof pluginManifest.logo !== "string" || !pluginManifest.logo.trim()) {
          errors.push('plugin.json must define "logo".');
        } else if (!exists(pluginManifest.logo.trim())) {
          errors.push(`plugin.json logo target does not exist: ${pluginManifest.logo}`);
        }
      } catch (error) {
        errors.push(`plugin.json is not valid JSON: ${error.message}`);
      }
    }

    const skillRel = "skills/orchestrate/SKILL.md";
    const rubricRel = "skills/orchestrate/references/review-rubric.md";
    const skillText = readText(skillRel);
    const rubricText = readText(rubricRel);
    if (skillText) {
      const fmMatch = skillText.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!fmMatch) {
        errors.push(`${skillRel} is missing valid YAML frontmatter.`);
      } else {
        if (!/^name:\s*orchestrate\s*$/m.test(fmMatch[1])) {
          errors.push(`${skillRel} frontmatter must declare "name: orchestrate".`);
        }
        const bodyBytes = Buffer.byteLength(fmMatch[2], "utf8");
        if (bodyBytes > MAX_SKILL_BODY_BYTES) {
          errors.push(`${skillRel} Markdown body (${bodyBytes} B) exceeds the ${MAX_SKILL_BODY_BYTES} B preloaded ceiling.`);
        }
      }
      const actualSkillHash = sha256File(path.join(root, skillRel));
      if (actualSkillHash !== FROZEN_SKILL_SHA256) {
        errors.push(`${skillRel} SHA-256 (${actualSkillHash}) differs from frozen digest (${FROZEN_SKILL_SHA256}).`);
      }
    }
    if (rubricText) {
      const actualRubricHash = sha256File(path.join(root, rubricRel));
      if (actualRubricHash !== FROZEN_RUBRIC_SHA256) {
        errors.push(`${rubricRel} SHA-256 (${actualRubricHash}) differs from frozen digest (${FROZEN_RUBRIC_SHA256}).`);
      }
    }

    const changelogText = readText("CHANGELOG.md");
    if (changelogText && pkg.version) {
      const lines = changelogText.replace(/\r\n/g, "\n").split("\n");
      const headerPrefix = `## [${pkg.version}]`;
      const startIdx = lines.findIndex((line) => line === headerPrefix || line.startsWith(`${headerPrefix} `));
      if (startIdx === -1) {
        errors.push(`CHANGELOG.md is missing an exact release heading for current version "${headerPrefix}".`);
      } else {
        let endIdx = lines.length;
        for (let i = startIdx + 1; i < lines.length; i += 1) {
          if (lines[i].startsWith("## ") || /^\[[^\]]+\]:\s/.test(lines[i])) {
            endIdx = i;
            break;
          }
        }
        if (!lines.slice(startIdx + 1, endIdx).join("\n").trim()) {
          errors.push(`CHANGELOG.md section for version ${pkg.version} is empty.`);
        }
      }
    }

    const requiredMetadata = [
      ["repository.url", pkg.repository?.url],
      ["homepage", pkg.homepage],
      ["bugs.url", pkg.bugs?.url],
      ["engines.node", pkg.engines?.node]
    ];
    for (const [label, value] of requiredMetadata) {
      if (typeof value !== "string" || value.trim() === "") {
        errors.push(`Add package.json metadata field "${label}" before publishing.`);
      }
    }
    if (pkg.engines?.node && !/^>=\s*22(?:\.0\.0)?$/.test(pkg.engines.node.trim())) {
      warnings.push(`Current release policy expects engines.node to be ">=22"; found ${JSON.stringify(pkg.engines.node)}.`);
    }

    const requiredPackageFiles = [
      "assets/logo.svg",
      "assets/architecture-overview.svg",
      "bin/agy-orchestrator.mjs",
      "scripts/install-register.mjs",
      "skills/orchestrate/SKILL.md",
      "skills/orchestrate/references/review-rubric.md",
      "skills/orchestrate/references/starter-prompt.md",
      "skills/orchestrate/references/nonhuman.md",
      "skills/orchestrate/references/ponytail.md",
      "plugin.json",
      "install.sh",
      "install.ps1",
      "README.md",
      "CHANGELOG.md",
      "LICENSE"
    ];

    for (const relativePath of requiredPackageFiles) {
      if (!exists(relativePath)) errors.push(`Required runtime/release file is missing: ${relativePath}`);
      const alwaysIncluded = ["package.json", "README.md", "LICENSE"].includes(relativePath);
      const coveredByFiles = alwaysIncluded || isPackageFileCovered(relativePath, pkg.files);
      if (!coveredByFiles) {
        errors.push(`package.json "files" does not clearly include ${relativePath}.`);
      }
    }

    const binEntries = Object.values(pkg.bin ?? {});
    if (binEntries.length === 0) errors.push("package.json has no bin entry.");
    for (const binPath of binEntries) {
      const normalizedBin = String(binPath).replace(/\\/g, "/").replace(/^\.\//, "");
      if (!exists(normalizedBin)) errors.push(`package.json bin target does not exist: ${binPath}`);
      if (!isPackageFileCovered(normalizedBin, pkg.files)) {
        errors.push(`package.json "files" does not include the bin target: ${binPath}`);
      }
    }

    const testCommand = pkg.scripts?.test;
    if (typeof testCommand !== "string" || !testCommand.trim()) {
      errors.push("package.json is missing the npm test script.");
    } else {
      const suitePaths = [...testCommand.matchAll(/(?:^|&&\s*)node\s+(tests\/[\w.-]+\.mjs)/g)].map((m) => m[1]);
      if (suitePaths.length === 0) {
        errors.push("Could not find test entrypoints in package.json scripts.test.");
      }
      for (const suitePath of suitePaths) {
        if (!exists(suitePath)) errors.push(`npm test references a missing test file: ${suitePath}`);
      }
      const publishingDoc = readText("docs/publishing.md");
      const countMatch = publishingDoc.match(/Runs all\s+(\d+)\s+test suites?/i);
      if (!countMatch) {
        errors.push('docs/publishing.md must state the exact suite count using a sentence such as "Runs all 6 test suites".');
      } else if (Number(countMatch[1]) !== suitePaths.length) {
        errors.push(`docs/publishing.md says ${countMatch[1]} test suites, but package.json scripts.test runs ${suitePaths.length}.`);
      }
      for (const suitePath of suitePaths) {
        if (!publishingDoc.includes(suitePath)) {
          errors.push(`docs/publishing.md does not list the test entrypoint that npm test runs: ${suitePath}`);
        }
      }
    }

    for (const relativePath of ["SECURITY.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md"]) {
      if (!exists(relativePath)) errors.push(`Add ${relativePath} before the public release.`);
    }

    const readmeText = readText("README.md");
    if (readmeText && !readmeText.includes("agy-orchestrator setup")) {
      errors.push('README.md must document running "agy-orchestrator setup".');
    }

    if (process.platform !== "win32") {
      for (const execRel of [
        "install.sh",
        "bin/agy-orchestrator.mjs",
        "scripts/check-syntax.mjs",
        "scripts/install-register.mjs",
        "scripts/release-preflight.mjs"
      ]) {
        const execAbs = path.join(root, execRel);
        if (fs.existsSync(execAbs) && (fs.statSync(execAbs).mode & 0o111) === 0) {
          errors.push(`Executable file is missing +x (0755) permission: ${execRel}`);
        }
      }
    }

    if (exists(".git")) {
      const trackedReviews = spawnSync(
        "git",
        ["-C", root, "ls-files", "docs/reviews", "docs/plans", "artifacts", "site", ".cache", "scratch"],
        { encoding: "utf8" }
      );
      if (trackedReviews.status === 0 && trackedReviews.stdout.trim()) {
        errors.push(`Internal review/artifact files must remain untracked in git: ${trackedReviews.stdout.trim().replace(/\s+/g, ", ")}`);
      }
    }

    const agyCandidates = [
      ...(process.env.PATH || "").split(path.delimiter).filter(Boolean),
      path.join(process.env.HOME || "", ".local/bin")
    ];
    const agyBin = agyCandidates
      .map((d) => path.join(d, process.platform === "win32" ? "agy.exe" : "agy"))
      .find((c) => fs.existsSync(c));
    if (agyBin) {
      const valRes = spawnSync(agyBin, ["plugin", "validate", "--strict", root], { encoding: "utf8", timeout: 10000 });
      if (valRes.status !== 0) {
        errors.push(`agy plugin validate --strict failed: ${(valRes.stderr || valRes.stdout || "").trim()}`);
      }
    }

    if (!pkg.scripts?.setup || !pkg.scripts?.status || !pkg.scripts?.test) {
      errors.push("Expected npm scripts setup, status, and test to be present.");
    }
    if (Object.keys(pkg.dependencies ?? {}).length > 0) {
      warnings.push(`Runtime npm dependencies are present (${Object.keys(pkg.dependencies).join(", ")}); zero runtime dependencies expected.`);
    }
  }

  for (const warning of warnings) console.warn(`WARN: ${warning}`);
  for (const error of errors) console.error(`FAIL: ${error}`);

  if (errors.length) {
    console.error(`\nRelease preflight failed with ${errors.length} error(s) and ${warnings.length} warning(s).`);
    process.exitCode = 1;
  } else {
    console.log(`\nRelease preflight passed${warnings.length ? ` with ${warnings.length} warning(s)` : ""}.`);
  }
}

const isEntryPoint = Boolean(
  process.argv[1] &&
  (() => {
    try {
      const resolvedArg = fs.realpathSync(path.resolve(process.argv[1]));
      const resolvedSelf = fs.realpathSync(__filename);
      return process.platform === "win32" || process.platform === "darwin"
        ? resolvedArg.toLowerCase() === resolvedSelf.toLowerCase()
        : resolvedArg === resolvedSelf;
    } catch {
      return false;
    }
  })()
);

if (isEntryPoint) {
  runReleasePreflight();
}
