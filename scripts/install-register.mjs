#!/usr/bin/env node

/**
 * Agy-Orchestrator Registration & Installation Engine (v1.0.0)
 * Zero-dependency cross-platform installer for Google Antigravity.
 *
 * Capabilities:
 * - Links or copies the pure-skill plugin into ~/.gemini/config/plugins/agy-orchestrator
 * - Provisions managed agy-orchestrator CLI shims in ~/.gemini/antigravity/bin without clobbering unmanaged files
 * - Inspects ~/.gemini/config/config.json strictly read-only via O_NOFOLLOW regular-file opens (zero config.json writes)
 * - Detects and optionally archives/restores a shadowing loose global ~/.gemini/config/skills/orchestrate directory
 * - Supports CLI flags: --check, --copy, --retire-loose-skill, --status, --json, --uninstall, --restore-loose-skill, --silent
 */

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MIN_NODE_MAJOR = 22;
export const PLUGIN_KEY = "agy-orchestrator";
export const MANAGED_SHIM_MARKER = "AGY_ORCHESTRATOR_MANAGED_SHIM";
export const CLI_SHIM_NAMES = ["agy-orchestrator"];

const fsPromises = fs.promises;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

const PACKAGE_VERSION = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8")).version || "1.0.0";
  } catch {
    return "1.0.0";
  }
})();

const DOC_EXCLUDED_ENTRIES = new Set(["plans", "reviews"]);
const COPY_EXCLUDED_SEGMENTS = new Set(["scratch", "artifacts", "site", ".cache", ".waymark", ".env", ".ds_store"]);
const COPY_ALLOWED_TOP_DIRS = new Set(["assets", "bin", "docs", "scripts", "skills"]);
const COPY_ALLOWED_ROOT_FILES = new Set([
  "plugin.json",
  "package.json",
  "install.ps1",
  "install.sh",
  "README.md",
  "CHANGELOG.md",
  "LICENSE"
]);

export function parseNodeMajorVersion(versionStr = process.versions.node) {
  const m = String(versionStr || "").trim().replace(/^v/i, "").match(/^(\d+)(?:\.\d+)?(?:\.\d+)?/);
  return m ? Number.parseInt(m[1], 10) : NaN;
}

export function assertSupportedNodeVersion(versionStr = process.versions.node) {
  const raw = String(versionStr || "").trim();
  const major = parseNodeMajorVersion(raw);
  if (!Number.isInteger(major) || major < MIN_NODE_MAJOR) {
    const display = raw ? (raw.startsWith("v") ? raw : `v${raw}`) : "unknown";
    throw new Error(
      `Unsupported Node.js version ${display}. Agy-Orchestrator requires Node.js >= ${MIN_NODE_MAJOR}.0.0.\n` +
      "Please upgrade Node.js (https://nodejs.org/ or via nvm/fnm/volta) and re-run setup."
    );
  }
  return major;
}

const isCaseInsensitivePlatform = (platform = os.platform()) => platform === "win32" || platform === "darwin";

export function normalizePathDir(rawDir, platform = os.platform()) {
  const trimmed = String(rawDir || "").trim().replace(/^"(.*)"$/, "$1");
  if (!trimmed) return "";
  const sep = platform === "win32" ? "\\" : "/";
  let normalized = platform === "win32" ? path.win32.normalize(trimmed) : path.posix.normalize(trimmed);
  let end = normalized.length;
  while (end > 0 && (normalized[end - 1] === "/" || normalized[end - 1] === "\\")) {
    end -= 1;
  }
  normalized = normalized.slice(0, end);
  const rootFixed = normalized || sep;
  return isCaseInsensitivePlatform(platform) ? rootFixed.toLowerCase() : rootFixed;
}

function sameRealPath(pathA, pathB) {
  try {
    const a = fs.realpathSync(pathA);
    const b = fs.realpathSync(pathB);
    return isCaseInsensitivePlatform() ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

export function lstatOrNull(filePath) {
  try {
    return fs.lstatSync(filePath);
  } catch (err) {
    if (err?.code === "ENOENT") return null;
    throw err;
  }
}

export function openRegularFile(filePath) {
  const lst = lstatOrNull(filePath);
  if (!lst) return null;
  if (lst.isSymbolicLink() || !lst.isFile()) {
    throw new Error(`Configuration error: ${filePath} must be a regular non-symlink file.`);
  }
  const flags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0);
  const fd = fs.openSync(filePath, flags);
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) {
      fs.closeSync(fd);
      throw new Error(`Configuration error: ${filePath} is not a regular file.`);
    }
    return { fd, stat: st };
  } catch (err) {
    try { fs.closeSync(fd); } catch {}
    throw err;
  }
}

export function isManagedShimFile(filePath) {
  try {
    const opened = openRegularFile(filePath);
    if (!opened) return false;
    let content;
    try {
      content = fs.readFileSync(opened.fd, "utf8");
    } finally {
      fs.closeSync(opened.fd);
    }
    return content.includes(MANAGED_SHIM_MARKER);
  } catch {
    return false;
  }
}

function isExecutableFile(filePath) {
  if (!fs.existsSync(filePath)) return false;
  if (os.platform() === "win32") return true;
  try {
    fs.accessSync(filePath, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function ensureTreeWritablePosix(targetDir) {
  if (os.platform() === "win32") return;
  const rootLst = lstatOrNull(targetDir);
  if (!rootLst) return;
  const walk = (p) => {
    const lst = lstatOrNull(p);
    if (!lst || lst.isSymbolicLink()) return;
    if (lst.isDirectory()) {
      try { fs.chmodSync(p, lst.mode | 0o700); } catch {}
      let entries = [];
      try { entries = fs.readdirSync(p); } catch {}
      for (const e of entries) walk(path.join(p, e));
    } else if (lst.isFile()) {
      try { fs.chmodSync(p, lst.mode | 0o600); } catch {}
    }
  };
  walk(targetDir);
}

export async function moveFilesystemEntry(srcPath, destPath, { renameImpl = fsPromises.rename } = {}) {
  try {
    await renameImpl(srcPath, destPath);
  } catch (err) {
    if (err?.code !== "EXDEV") throw err;
    const lst = lstatOrNull(srcPath);
    if (!lst) return;
    if (lst.isSymbolicLink()) {
      const linkTarget = await fsPromises.readlink(srcPath);
      await fsPromises.symlink(linkTarget, destPath);
      await fsPromises.unlink(srcPath);
    } else {
      await fsPromises.cp(srcPath, destPath, { recursive: true, verbatimSymlinks: true });
      ensureTreeWritablePosix(srcPath);
      await fsPromises.rm(srcPath, { recursive: true, force: true });
    }
  }
}

async function safeWriteFileIfChanged(filePath, content, mode = 0o644) {
  try {
    const opened = openRegularFile(filePath);
    if (opened) {
      let existing;
      try { existing = fs.readFileSync(opened.fd, "utf8"); }
      finally { fs.closeSync(opened.fd); }
      if (existing === content) return false;
    }
  } catch (err) {
    if (err?.code !== "ENOENT") throw err;
  }
  const tmpPath = `${filePath}.tmp-${process.pid}-${crypto.randomUUID()}`;
  const handle = await fsPromises.open(tmpPath, "wx", mode);
  try {
    try {
      await handle.writeFile(content, "utf8");
    } finally {
      await handle.close();
    }
    await fsPromises.rename(tmpPath, filePath);
  } catch (err) {
    try { await fsPromises.unlink(tmpPath); } catch {}
    throw err;
  }
  return true;
}

export function resolveProfilePaths() {
  const homeDir = process.env.AGY_TEST_PROFILE_DIR || os.homedir();
  const geminiConfigDir = path.join(homeDir, ".gemini", "config");
  const pluginsDir = path.join(geminiConfigDir, "plugins");
  const pluginDest = path.join(pluginsDir, PLUGIN_KEY);
  const looseSkillsDir = path.join(geminiConfigDir, "skills");
  const looseSkillPath = path.join(looseSkillsDir, "orchestrate");
  const backupRootDir = path.join(geminiConfigDir, "backups", PLUGIN_KEY);
  const looseSkillBackupPath = path.join(backupRootDir, "loose-skill-orchestrate");
  const configJsonPath = path.join(geminiConfigDir, "config.json");
  const antigravityBinDir = path.join(homeDir, ".gemini", "antigravity", "bin");
  return {
    homeDir,
    geminiConfigDir,
    pluginsDir,
    pluginDest,
    looseSkillsDir,
    looseSkillPath,
    backupRootDir,
    looseSkillBackupPath,
    configJsonPath,
    antigravityBinDir
  };
}

export function isDirOnPath(targetDir, pathEnv = process.env.PATH || process.env.Path || "", platform = os.platform()) {
  if (!targetDir || !pathEnv) return false;
  const delim = platform === "win32" ? ";" : ":";
  const targetNorm = normalizePathDir(targetDir, platform);
  let targetReal = "";
  try { targetReal = normalizePathDir(fs.realpathSync(targetDir), platform); } catch {}

  for (const rawEntry of String(pathEnv).split(delim)) {
    const entryNorm = normalizePathDir(rawEntry, platform);
    if (!entryNorm) continue;
    if (entryNorm === targetNorm || (targetReal && entryNorm === targetReal)) return true;
    try {
      const entryReal = normalizePathDir(fs.realpathSync(rawEntry.trim().replace(/^"(.*)"$/, "$1")), platform);
      if (entryReal && (entryReal === targetNorm || (targetReal && entryReal === targetReal))) return true;
    } catch {}
  }
  return false;
}

export function formatPathOnboardingLines(antigravityBinDir, { platform = os.platform() } = {}) {
  if (platform === "win32") {
    return [
      `[NEXT STEP] CLI bin directory is not on your PATH: ${antigravityBinDir}`,
      "  PowerShell (current session):",
      '    $bin = "$env:USERPROFILE\\.gemini\\antigravity\\bin"; $parts = @($env:Path -split ";" | Where-Object { $_.Trim() }); if (@($parts | ForEach-Object { $_.TrimEnd("\\") }) -notcontains $bin) { $env:Path = ($parts + $bin) -join ";" }',
      "  PowerShell (persistent user PATH, preserves REG_EXPAND_SZ):",
      '    $bin = "$env:USERPROFILE\\.gemini\\antigravity\\bin"; $raw = "%USERPROFILE%\\.gemini\\antigravity\\bin"; $k = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey("Environment"); try { $cur = [string]$k.GetValue("Path", "", [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames); $parts = @($cur -split ";" | Where-Object { $_.Trim() }); $norm = @($parts | ForEach-Object { $_.TrimEnd("\\") }); if ($norm -notcontains $bin -and $norm -notcontains $raw) { $k.SetValue("Path", (($parts + $raw) -join ";"), [Microsoft.Win32.RegistryValueKind]::ExpandString) } } finally { $k.Close() }',
      "  Or run without modifying PATH:",
      "    npx agy-orchestrator@latest status",
      "    npx agy-orchestrator@latest uninstall"
    ];
  }
  return [
    `[NEXT STEP] CLI bin directory is not on your PATH: ${antigravityBinDir}`,
    "  Bash / Zsh (add to ~/.bashrc or ~/.zshrc):",
    '    export PATH="$HOME/.gemini/antigravity/bin:$PATH"',
    "  Or run without modifying PATH:",
    "    npx agy-orchestrator@latest status",
    "    npx agy-orchestrator@latest uninstall"
  ];
}

export function formatWindowsCmdShim(targetCliPath) {
  return [
    "@echo off",
    "chcp 65001 >nul",
    `REM ${MANAGED_SHIM_MARKER}`,
    "setlocal",
    "where node.exe >nul 2>nul",
    "if errorlevel 1 goto :fallback",
    `(goto) 2>nul & node.exe "${targetCliPath}" %*`,
    ":fallback",
    `(goto) 2>nul & "${process.execPath}" "${targetCliPath}" %*`,
    ""
  ].join("\r\n");
}

function formatPosixShim(targetCliPath) {
  const esc = (p) => p.replace(/\\/g, "/").replace(/(["\\$`])/g, "\\$1");
  return [
    "#!/bin/sh",
    `# ${MANAGED_SHIM_MARKER}`,
    "set -eu",
    "if command -v node >/dev/null 2>&1; then",
    `  exec node "${esc(targetCliPath)}" "$@"`,
    "fi",
    `exec "${esc(process.execPath)}" "${esc(targetCliPath)}" "$@"`,
    ""
  ].join("\n");
}

function detectCliShims() {
  const { antigravityBinDir } = resolveProfilePaths();
  const isWin = os.platform() === "win32";
  const expectedFiles = isWin ? CLI_SHIM_NAMES.flatMap((n) => [n, `${n}.cmd`]) : CLI_SHIM_NAMES;
  const present = expectedFiles.filter((name) => {
    const full = path.join(antigravityBinDir, name);
    return isExecutableFile(full) && isManagedShimFile(full);
  });
  const unmanagedConflicts = expectedFiles.filter((name) => {
    const full = path.join(antigravityBinDir, name);
    return Boolean(lstatOrNull(full)) && !isManagedShimFile(full);
  });
  return {
    exists: present.length === expectedFiles.length,
    onPath: isDirOnPath(antigravityBinDir),
    dir: antigravityBinDir,
    shims: present,
    unmanagedConflicts
  };
}

export function parseAndValidateJsonConfig(filePath) {
  const opened = openRegularFile(filePath);
  if (!opened) return null;
  let content;
  try {
    content = fs.readFileSync(opened.fd, "utf8").replace(/^\uFEFF/, "");
  } finally {
    fs.closeSync(opened.fd);
  }
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    throw new Error(
      `Configuration error: ${filePath} contains invalid JSON (${err.message}). Operation aborted to protect user state.`
    );
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(
      `Configuration error: ${filePath} must contain a JSON object. Operation aborted to protect user state.`
    );
  }
  if (parsed.plugins !== undefined && (typeof parsed.plugins !== "object" || parsed.plugins === null || Array.isArray(parsed.plugins))) {
    throw new Error(
      `Configuration error: ${filePath} property "plugins" must be a JSON object. Operation aborted to protect user state.`
    );
  }
  return parsed;
}

function inspectConfigStatus(configJsonPath) {
  try {
    const parsed = parseAndValidateJsonConfig(configJsonPath);
    if (!parsed) return { exists: false, corrupt: false, error: null, enabled: true };
    const entry = parsed.plugins?.[PLUGIN_KEY];
    const enabled =
      entry && typeof entry === "object" && !Array.isArray(entry) && typeof entry.enabled === "boolean"
        ? entry.enabled
        : true;
    return { exists: true, corrupt: false, error: null, enabled };
  } catch (err) {
    return { exists: true, corrupt: true, error: err.message, enabled: false };
  }
}

export function detectExistingInstallation() {
  const {
    pluginDest,
    looseSkillPath,
    looseSkillBackupPath,
    configJsonPath
  } = resolveProfilePaths();

  const pluginLst = lstatOrNull(pluginDest);
  const pluginIsSymlink = Boolean(pluginLst?.isSymbolicLink());
  const pluginExists = fs.existsSync(pluginDest);
  const pluginBrokenSymlink = pluginIsSymlink && !pluginExists;
  let pluginTarget = null;
  if (pluginIsSymlink) {
    try { pluginTarget = fs.readlinkSync(pluginDest); } catch {}
  }
  const pluginPointsElsewhere = Boolean(pluginIsSymlink && pluginExists && !sameRealPath(pluginDest, repoRoot));

  let installedVersion = null;
  let skillFilesPresent = false;
  if (pluginExists) {
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(pluginDest, "plugin.json"), "utf8").replace(/^\uFEFF/, ""));
      installedVersion = manifest.version || null;
    } catch {}
    skillFilesPresent =
      fs.existsSync(path.join(pluginDest, "skills", "orchestrate", "SKILL.md")) &&
      fs.existsSync(path.join(pluginDest, "skills", "orchestrate", "references", "review-rubric.md")) &&
      fs.existsSync(path.join(pluginDest, "skills", "orchestrate", "references", "starter-prompt.md")) &&
      fs.existsSync(path.join(pluginDest, "skills", "orchestrate", "references", "nonhuman.md")) &&
      fs.existsSync(path.join(pluginDest, "skills", "orchestrate", "references", "ponytail.md"));
  }
  const versionMismatch = Boolean(pluginExists && installedVersion !== PACKAGE_VERSION);

  const looseExists = Boolean(lstatOrNull(looseSkillPath));
  const looseBackupExists = Boolean(lstatOrNull(looseSkillBackupPath));

  const cliShim = detectCliShims();
  const config = inspectConfigStatus(configJsonPath);

  const isInstalled = Boolean(pluginLst || cliShim.shims.length > 0);
  const isComplete =
    pluginExists &&
    skillFilesPresent &&
    !pluginPointsElsewhere &&
    !versionMismatch &&
    cliShim.exists &&
    cliShim.unmanagedConflicts.length === 0 &&
    !config.corrupt &&
    config.enabled;

  return {
    isInstalled,
    isComplete,
    version: PACKAGE_VERSION,
    details: {
      plugin: {
        exists: pluginExists,
        target: pluginTarget,
        isSymlink: pluginIsSymlink,
        brokenSymlink: pluginBrokenSymlink,
        isCopyFallback: pluginExists && !pluginIsSymlink,
        pointsElsewhere: pluginPointsElsewhere,
        version: installedVersion,
        versionMismatch,
        skillFilesPresent,
        path: pluginDest
      },
      cliShim,
      config,
      looseSkill: {
        exists: looseExists,
        path: looseSkillPath,
        backupExists: looseBackupExists,
        backupPath: looseSkillBackupPath
      }
    }
  };
}

async function installCliShims({ log }) {
  const { pluginDest, antigravityBinDir } = resolveProfilePaths();
  const sourceCli = path.join(repoRoot, "bin", "agy-orchestrator.mjs");
  const pluginCli = path.join(pluginDest, "bin", "agy-orchestrator.mjs");
  for (const cliPath of [sourceCli, pluginCli]) {
    if (fs.existsSync(cliPath)) {
      try { fs.chmodSync(cliPath, 0o755); } catch {}
    }
  }
  const targetCli = fs.existsSync(pluginCli) ? pluginCli : sourceCli;
  await fsPromises.mkdir(antigravityBinDir, { recursive: true });

  const posixBody = formatPosixShim(targetCli);
  const winBody = formatWindowsCmdShim(targetCli);
  const canWrite = (shimPath) => {
    const lst = lstatOrNull(shimPath);
    if (!lst) return true;
    return isManagedShimFile(shimPath);
  };

  let changed = false;
  let skippedUnmanaged = false;
  for (const name of CLI_SHIM_NAMES) {
    const posixPath = path.join(antigravityBinDir, name);
    if (canWrite(posixPath)) {
      if (await safeWriteFileIfChanged(posixPath, posixBody, 0o755)) changed = true;
      try { fs.chmodSync(posixPath, 0o755); } catch {}
    } else {
      skippedUnmanaged = true;
      log(`[INFO] Preserving existing unmanaged executable at: ${posixPath}`);
    }
    if (os.platform() === "win32") {
      const winPath = path.join(antigravityBinDir, `${name}.cmd`);
      if (canWrite(winPath)) {
        if (await safeWriteFileIfChanged(winPath, winBody, 0o644)) changed = true;
      } else {
        skippedUnmanaged = true;
        log(`[INFO] Preserving existing unmanaged command shim at: ${winPath}`);
      }
    }
  }
  if (!skippedUnmanaged) {
    log(`[OK] CLI shim installed in: ${antigravityBinDir}${changed ? "" : " (up-to-date)"}`);
  }
}

export async function runInstall(options = {}) {
  assertSupportedNodeVersion(options.nodeVersion);
  const {
    geminiConfigDir,
    pluginsDir,
    pluginDest,
    looseSkillPath,
    backupRootDir,
    looseSkillBackupPath,
    configJsonPath,
    antigravityBinDir
  } = resolveProfilePaths();
  const log = options.silent ? () => {} : console.log;

  // Fail-closed read-only check on existing config.json before any check return or mutation.
  parseAndValidateJsonConfig(configJsonPath);

  const existing = detectExistingInstallation();
  if (options.checkOnly) {
    if (existing.isInstalled) {
      log("Existing Agy-Orchestrator installation detected:");
      if (existing.details.plugin.exists) log(`  [OK] Native Plugin: ${pluginDest}`);
      if (existing.details.cliShim.exists) log(`  [OK] CLI Shim (agy-orchestrator): ${antigravityBinDir}`);
      if (existing.details.looseSkill.exists) {
        log(`  [INFO] Loose global skill also present at ${looseSkillPath} (pass --retire-loose-skill during setup to archive)`);
      }
    } else {
      log("Pre-flight check: No active Agy-Orchestrator installation detected (clean profile).");
    }
    log("\n[OK] Pre-flight check complete. Zero changes written.");
    return existing;
  }

  log(
    existing.isInstalled
      ? `Synchronizing Agy-Orchestrator to v${PACKAGE_VERSION}...`
      : `Installing Agy-Orchestrator v${PACKAGE_VERSION}...`
  );

  try {
    await fsPromises.mkdir(geminiConfigDir, { recursive: true });
    const probeFile = path.join(geminiConfigDir, `.preflight-${process.pid}-${crypto.randomUUID()}.tmp`);
    const handle = await fsPromises.open(probeFile, "wx", 0o600);
    try { await handle.writeFile("ok", "utf8"); }
    finally { await handle.close(); await fsPromises.unlink(probeFile); }
  } catch (err) {
    throw new Error(
      `Pre-flight check failed: cannot write to Antigravity configuration directory (${geminiConfigDir}): ${err.message}`
    );
  }

  let pluginLst = null;
  try { pluginLst = fs.lstatSync(pluginDest, { bigint: true }); }
  catch (err) { if (err.code !== "ENOENT") throw err; }
  const sourceStat = fs.statSync(repoRoot, { bigint: true });
  const installedSource =
    Boolean(pluginLst?.isDirectory()) &&
    pluginLst.dev === sourceStat.dev &&
    pluginLst.ino === sourceStat.ino;

  const isGitRepo = fs.existsSync(path.join(repoRoot, ".git"));
  const isTempOrNpx =
    !isGitRepo ||
    repoRoot.includes("_npx") ||
    repoRoot.includes("npm-cache") ||
    repoRoot.includes("node_modules");
  const mustCopyPlugin = Boolean(isTempOrNpx || options.forceCopyFallback);

  await fsPromises.mkdir(pluginsDir, { recursive: true });
  const copyFilter = (src) => {
    const rel = path.relative(repoRoot, src);
    if (!rel) return true;
    const parts = rel.split(path.sep);
    if (parts.length === 1) {
      return COPY_ALLOWED_TOP_DIRS.has(parts[0]) || COPY_ALLOWED_ROOT_FILES.has(parts[0]);
    }
    if (!COPY_ALLOWED_TOP_DIRS.has(parts[0])) return false;
    if (parts[0] === "bin") return parts.length === 2 && parts[1] === "agy-orchestrator.mjs";
    const lower = rel.toLowerCase();
    const lowerParts = parts.map((p) => p.toLowerCase());
    if (lower.endsWith(".tgz") || lower.endsWith(".log")) return false;
    if (lowerParts.some((p) => COPY_EXCLUDED_SEGMENTS.has(p))) return false;
    const base = lowerParts[lowerParts.length - 1];
    if (base === "hooks.json" || base === "mcp_config.json") return false;
    if (parts[0] === "docs" && DOC_EXCLUDED_ENTRIES.has(parts[1])) return false;
    if (parts[0] === "docs" && parts[1] === "assets" && parts[2] === "social-preview.png") return false;
    if (parts[0] === "scripts" && (parts[1] === "release-preflight.mjs" || parts[1] === "check-syntax.mjs")) return false;
    return true;
  };

  const pluginExists = fs.existsSync(pluginDest);
  const pluginPointsElsewhere = Boolean(pluginLst && pluginExists && pluginLst.isSymbolicLink() && !sameRealPath(pluginDest, repoRoot));

  if (pluginLst && !installedSource && (!pluginExists || mustCopyPlugin || !pluginLst.isSymbolicLink() || pluginPointsElsewhere)) {
    if (pluginLst.isSymbolicLink()) await fsPromises.unlink(pluginDest);
    else {
      ensureTreeWritablePosix(pluginDest);
      await fsPromises.rm(pluginDest, { recursive: true, force: true });
    }
    pluginLst = null;
  }

  if (!pluginLst) {
    if (mustCopyPlugin) {
      await fsPromises.cp(repoRoot, pluginDest, { recursive: true, filter: copyFilter });
      ensureTreeWritablePosix(pluginDest);
      log(`[OK] Native Antigravity Plugin copied to: ${pluginDest}`);
    } else {
      try {
        fs.symlinkSync(repoRoot, pluginDest, os.platform() === "win32" ? "junction" : "dir");
        log(`[OK] Native Antigravity Plugin linked: ${pluginDest} -> ${repoRoot}`);
      } catch {
        await fsPromises.cp(repoRoot, pluginDest, { recursive: true, filter: copyFilter });
        ensureTreeWritablePosix(pluginDest);
        log(`[OK] Native Antigravity Plugin copied to: ${pluginDest}`);
      }
    }
  } else {
    log(`[OK] Native Antigravity Plugin already ${pluginLst.isSymbolicLink() ? "linked" : "installed"}: ${pluginDest}`);
  }

  if (options.retireLooseSkill) {
    const looseLst = lstatOrNull(looseSkillPath);
    if (looseLst) {
      await fsPromises.mkdir(backupRootDir, { recursive: true, mode: 0o700 });
      try { fs.chmodSync(backupRootDir, 0o700); } catch {}
      const existingBak = lstatOrNull(looseSkillBackupPath);
      if (existingBak) {
        if (existingBak.isSymbolicLink()) {
          await fsPromises.unlink(looseSkillBackupPath);
        } else {
          ensureTreeWritablePosix(looseSkillBackupPath);
          await fsPromises.rm(looseSkillBackupPath, { recursive: true, force: true });
        }
      }
      await moveFilesystemEntry(looseSkillPath, looseSkillBackupPath);
      log(`[OK] Archived loose global skill ${looseSkillPath} -> ${looseSkillBackupPath}`);
    }
  }

  await installCliShims({ log });

  const after = detectExistingInstallation();
  if (!after.details.cliShim.onPath) {
    log("");
    for (const line of formatPathOnboardingLines(antigravityBinDir)) log(line);
  }
  if (after.details.looseSkill.exists) {
    log(`\n[INFO] Loose global skill detected at ${looseSkillPath}.`);
    log("  To let the agy-orchestrator plugin manage /orchestrate without duplicate discovery, run:");
    log("    agy-orchestrator setup --retire-loose-skill");
  }
  log("\n[OK] Agy-Orchestrator setup complete. Reload Antigravity Desktop IDE (or open a new agy session), and manage via customization://agy-orchestrator");
  return after;
}

export function runStatus(options = {}) {
  assertSupportedNodeVersion(options.nodeVersion);
  const status = detectExistingInstallation();
  if (options.json) {
    if (!options.silent) console.log(JSON.stringify(status, null, 2));
    return status;
  }
  const log = options.silent ? () => {} : console.log;
  const { plugin, cliShim, config, looseSkill } = status.details;
  log("Checking Agy-Orchestrator installation status...\n");
  log(
    plugin.exists && plugin.skillFilesPresent && !plugin.pointsElsewhere && !plugin.versionMismatch
      ? `- Native Plugin (${PLUGIN_KEY}): ACTIVE (${plugin.path}${plugin.isSymlink ? " [linked]" : " [copied]"}, v${plugin.version})`
      : `- Native Plugin (${PLUGIN_KEY}): ${plugin.brokenSymlink ? "BROKEN LINK" : plugin.pointsElsewhere ? "POINTS ELSEWHERE" : plugin.versionMismatch ? `VERSION MISMATCH (${plugin.version} vs ${PACKAGE_VERSION})` : "MISSING"} (${plugin.path})`
  );
  log(
    plugin.skillFilesPresent
      ? "- Bundled /orchestrate Skill & Review Rubric: VERIFIED"
      : "- Bundled /orchestrate Skill & Review Rubric: MISSING"
  );
  log(
    cliShim.exists
      ? `- CLI Shim (agy-orchestrator): INSTALLED (${cliShim.dir}${cliShim.onPath ? ", on PATH" : ", not on PATH"})`
      : cliShim.unmanagedConflicts.length > 0
        ? `- CLI Shim (agy-orchestrator): UNMANAGED CONFLICT (${cliShim.unmanagedConflicts.join(", ")})`
        : `- CLI Shim (agy-orchestrator): MISSING (${cliShim.dir})`
  );
  log(
    config.corrupt
      ? `- Plugin Enabled (config.json): CORRUPT (${config.error})`
      : config.enabled
        ? "- Plugin Enabled (config.json): ENABLED"
        : "- Plugin Enabled (config.json): DISABLED (enable via customization://agy-orchestrator)"
  );
  log(
    looseSkill.exists
      ? `- Loose Skill Shadow (${looseSkill.path}): PRESENT (optional: run 'agy-orchestrator setup --retire-loose-skill')`
      : looseSkill.backupExists
        ? `- Loose Skill Shadow (${looseSkill.path}): RETIRED (archived at ${looseSkill.backupPath})`
        : `- Loose Skill Shadow (${looseSkill.path}): NONE`
  );
  log(`\nOverall Status: ${status.isComplete ? "HEALTHY & ACTIVE" : "INCOMPLETE / ACTION REQUIRED"}`);
  return status;
}

export async function runUninstall(options = {}) {
  assertSupportedNodeVersion(options.nodeVersion);
  const {
    pluginDest,
    looseSkillsDir,
    looseSkillPath,
    backupRootDir,
    looseSkillBackupPath,
    antigravityBinDir
  } = resolveProfilePaths();
  const log = options.silent ? () => {} : console.log;

  let removedPlugin = false;
  const pluginLst = lstatOrNull(pluginDest);
  if (pluginLst) {
    if (pluginLst.isSymbolicLink()) {
      await fsPromises.unlink(pluginDest);
    } else {
      ensureTreeWritablePosix(pluginDest);
      await fsPromises.rm(pluginDest, { recursive: true, force: true });
    }
    removedPlugin = true;
    log(`[OK] Removed plugin installation: ${pluginDest}`);
  }

  let removedShims = 0;
  for (const name of CLI_SHIM_NAMES) {
    for (const candidate of [path.join(antigravityBinDir, name), path.join(antigravityBinDir, `${name}.cmd`)]) {
      if (isManagedShimFile(candidate)) {
        try {
          await fsPromises.unlink(candidate);
          removedShims += 1;
          log(`[OK] Removed managed CLI shim: ${candidate}`);
        } catch (err) {
          if (err.code !== "ENOENT") throw err;
        }
      }
    }
  }

  let restoredLooseSkill = false;
  if (options.restoreLooseSkill && Boolean(lstatOrNull(looseSkillBackupPath)) && !lstatOrNull(looseSkillPath)) {
    await fsPromises.mkdir(looseSkillsDir, { recursive: true });
    await moveFilesystemEntry(looseSkillBackupPath, looseSkillPath);
    restoredLooseSkill = true;
    log(`[OK] Restored archived loose skill to: ${looseSkillPath}`);
    try {
      const remaining = await fsPromises.readdir(backupRootDir);
      if (remaining.length === 0) await fsPromises.rmdir(backupRootDir);
    } catch {}
  }

  log("\n[OK] Agy-Orchestrator uninstallation complete. Reload Antigravity Desktop IDE (or start a new agy session) to clear the skill.");
  return { removedPlugin, removedShims, restoredLooseSkill };
}

function validateRegisterCliArgs(args) {
  const isUninstall = args.includes("uninstall") || args.includes("--uninstall");
  const isStatus = args.includes("status") || args.includes("--status");
  const isSetup = args.includes("setup") || args.includes("--setup");
  const modeCount = Number(isUninstall) + Number(isStatus) + Number(isSetup);
  if (modeCount > 1) {
    throw new Error("Conflicting commands supplied to install-register.mjs.");
  }

  const allowed = isUninstall
    ? new Set(["uninstall", "--uninstall", "--restore-loose-skill", "--silent"])
    : isStatus
      ? new Set(["status", "--status", "--json", "--silent"])
      : new Set(["setup", "--setup", "--check", "--copy", "--retire-loose-skill", "--silent"]);

  for (const arg of args) {
    if (!allowed.has(arg)) {
      throw new Error(
        `Unknown option or argument '${arg}'. Run 'node scripts/install-register.mjs --help' for usage.`
      );
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const has = (flag) => args.includes(flag);
  if (has("--help") || has("-h")) {
    console.log(
      "Usage: node scripts/install-register.mjs [--check] [--copy] [--retire-loose-skill] [--status] [--json] [--uninstall] [--restore-loose-skill] [--silent]"
    );
    return;
  }
  validateRegisterCliArgs(args);
  if (has("uninstall") || has("--uninstall")) {
    await runUninstall({
      restoreLooseSkill: has("--restore-loose-skill"),
      silent: has("--silent")
    });
    return;
  }
  if (has("status") || has("--status")) {
    const status = runStatus({ json: has("--json"), silent: has("--silent") });
    process.exitCode = status.isComplete ? 0 : 1;
    return;
  }
  await runInstall({
    checkOnly: has("--check"),
    forceCopyFallback: has("--copy"),
    retireLooseSkill: has("--retire-loose-skill"),
    silent: has("--silent")
  });
}

const isEntryPoint = Boolean(
  process.argv[1] &&
  (() => {
    try {
      const resolvedArg = fs.realpathSync(path.resolve(process.argv[1]));
      const resolvedSelf = fs.realpathSync(__filename);
      return isCaseInsensitivePlatform()
        ? resolvedArg.toLowerCase() === resolvedSelf.toLowerCase()
        : resolvedArg === resolvedSelf;
    } catch {
      return false;
    }
  })()
);

if (isEntryPoint) {
  main().catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  });
}
