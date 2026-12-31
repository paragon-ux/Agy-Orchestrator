#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function walkFiles(absDir, relPrefix = "", { skipDirs = new Set() } = {}) {
  const out = [];
  if (!fs.existsSync(absDir)) return out;
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      out.push(...walkFiles(path.join(absDir, entry.name), path.posix.join(relPrefix, entry.name), { skipDirs }));
    } else if (entry.isFile()) {
      out.push(path.posix.join(relPrefix, entry.name));
    }
  }
  return out.sort();
}

const ROOT_PUBLIC_FILES = [
  "README.md",
  "README.zh-CN.md",
  "README.zh-TW.md",
  "CHANGELOG.md",
  "DECISIONS.md",
  "SECURITY.md",
  "CONTRIBUTING.md",
  "CODE_OF_CONDUCT.md",
  "plugin.json",
  "package.json",
  "zensical.toml"
];

const DOC_MD_FILES = walkFiles(path.join(root, "docs"), "docs", {
  skipDirs: new Set(["plans", "reviews"])
}).filter((p) => p.endsWith(".md"));

const PUBLIC_TEXT_FILES = [...ROOT_PUBLIC_FILES, ...DOC_MD_FILES];

const SVG_FILES = [
  ...walkFiles(path.join(root, "assets"), "assets").filter((p) => p.endsWith(".svg")),
  ...walkFiles(path.join(root, "docs", "assets"), "docs/assets").filter((p) => p.endsWith(".svg"))
];

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const INTERNAL_JARGON_RE =
  /\b(?:PASS|FAIL|CLEAN|SHIP NOW|LGTM|NEEDS FIXES|BLOCKED|Trial[- ]\d|Round \d|Arm [AB]|CodeQL|DEV-\d+|RCA-\d+|Batch [A-Z]|P[0-3]|PR #\d+)\b|(?:^|\n)\s*(?:Verdict|Workspace):/;
const BUZZWORD_RE =
  /\b(seamless|seamlessly|unlock|elevate|empower|delve|showcase|testament|game-changer|cutting-edge|revolutionary|next-generation)\b/i;
const HTML_DASH_ENTITY_RE = /&(mdash|ndash|#8212|#8211|#x2014|#x2013);/i;
const REAL_LOCAL_PATH_RE = /(?:\/home\/(?!user(?:[\/`'"]|$))[a-zA-Z0-9._-]+|\/Users\/(?!user(?:[\/`'"]|$))[a-zA-Z0-9._-]+|C:\\Users\\(?!USER(?:[\\`'"]|$)|user(?:[\\`'"]|$))[a-zA-Z0-9._-]+)/;

function stripCode(md) {
  return md.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
}

function stripFencedCode(md) {
  return md.replace(/```[\s\S]*?```/g, "");
}

function checkCommonText(label, raw) {
  assert.ok(!raw.includes("\u2014"), `${label} contains a prose em dash (U+2014)`);
  assert.ok(!raw.includes("\u2013"), `${label} contains a prose en dash (U+2013)`);
  assert.ok(!HTML_DASH_ENTITY_RE.test(raw), `${label} contains an HTML em/en dash entity`);
  assert.ok(!UUID_RE.test(raw), `${label} leaks a conversation UUID`);
  const jargonTarget = raw.replace(/<img\b[^>]*>/gi, "");
  assert.ok(!INTERNAL_JARGON_RE.test(jargonTarget), `${label} leaks internal review jargon`);
  assert.ok(!BUZZWORD_RE.test(raw), `${label} contains banned AI marketing buzzword`);
  assert.ok(!REAL_LOCAL_PATH_RE.test(raw), `${label} leaks a local user home path`);
}

for (const rel of PUBLIC_TEXT_FILES) {
  const abs = path.join(root, rel);
  assert.ok(fs.existsSync(abs), `Missing public doc file: ${rel}`);
  const raw = fs.readFileSync(abs, "utf8");
  checkCommonText(rel, raw);

  if (rel.endsWith(".md")) {
    const prose = stripFencedCode(raw);
    const proseNoInlineCode = stripCode(raw);
    assert.ok(!/\s--\s/.test(proseNoInlineCode), `${rel} uses spaced double-hyphen prose dash`);

    for (const m of prose.matchAll(/!?\[[^\]]*\]\(([^)#?\s]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:|customization:|sidecar:|conversation:)/.test(target)) continue;
      const resolved = path.resolve(path.dirname(abs), target);
      assert.ok(fs.existsSync(resolved), `${rel} has broken relative link: ${target}`);
    }
  }
}

for (const rel of SVG_FILES) {
  const abs = path.join(root, rel);
  assert.ok(fs.existsSync(abs), `Missing SVG asset: ${rel}`);
  const raw = fs.readFileSync(abs, "utf8");
  assert.match(raw, /^<svg\b[\s\S]*<\/svg>\s*$/, `${rel} must be a complete <svg> document`);
  checkCommonText(rel, raw);
  assert.ok(!/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(raw), `${rel} contains unescaped '&'`);
  assert.ok(!/\.kpi-val-acs\b/.test(raw), `${rel} retains cloned ACS class name`);
  for (const m of raw.matchAll(/font-size\s*[:=]\s*["']?([0-9.]+)px?/gi)) {
    assert.ok(Number(m[1]) >= 12, `${rel} uses font-size ${m[1]}px below 12px readability floor`);
  }
}

const releaseWorkflow = fs.readFileSync(path.join(root, ".github/workflows/release-tag.yml"), "utf8");
const notesMatch = releaseWorkflow.match(/const body = \[([\s\S]*?)\]\.join\("\\n"\);/);
assert.ok(notesMatch, "release-tag.yml must contain the plain-English release notes template");
checkCommonText(".github/workflows/release-tag.yml (release notes template)", notesMatch[1]);

assert.equal(
  fs.readFileSync(path.join(root, "assets/architecture-overview.svg"), "utf8"),
  fs.readFileSync(path.join(root, "docs/assets/architecture-overview.svg"), "utf8"),
  "assets/architecture-overview.svg must stay in sync with docs/assets/architecture-overview.svg"
);
assert.equal(
  fs.readFileSync(path.join(root, "assets/logo.svg"), "utf8"),
  fs.readFileSync(path.join(root, "docs/assets/logo.svg"), "utf8"),
  "assets/logo.svg must stay in sync with docs/assets/logo.svg"
);

console.log(`Public copy and SVG hygiene verified (${PUBLIC_TEXT_FILES.length} docs/manifests + ${SVG_FILES.length} SVGs + release template)`);
