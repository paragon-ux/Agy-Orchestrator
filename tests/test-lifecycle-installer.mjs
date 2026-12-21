#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { moveFilesystemEntry } from "../scripts/install-register.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cliBin = path.join(root, "bin", "agy-orchestrator.mjs");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

function makeProfile() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "agy-orch-lifecycle-"));
}

function runCli(profileDir, args, extraEnv = {}) {
  return spawnSync(process.execPath, [cliBin, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, AGY_TEST_PROFILE_DIR: profileDir, ...extraEnv }
  });
}

// 1. Fresh symlink install, idempotent re-run, shim execution, and clean uninstall
{
  const profile = makeProfile();
  try {
    const binDir = path.join(profile, ".gemini", "antigravity", "bin");
    const pathSep = os.platform() === "win32" ? ";" : ":";
    const envWithPath = { PATH: `${binDir}${pathSep}${process.env.PATH || ""}` };

    const install1 = runCli(profile, ["setup"], envWithPath);
    assert.equal(install1.status, 0, install1.stderr || install1.stdout);

    const configPath = path.join(profile, ".gemini", "config", "config.json");
    assert.equal(fs.existsSync(configPath), false, "Installer must never create config.json");

    const status1 = runCli(profile, ["status", "--json"], envWithPath);
    assert.equal(status1.status, 0, status1.stdout);
    const s1 = JSON.parse(status1.stdout);
    assert.equal(s1.isInstalled, true);
    assert.equal(s1.isComplete, true);
    assert.equal(s1.details.plugin.skillFilesPresent, true);
    assert.equal(s1.details.cliShim.onPath, true);

    const shimExec =
      os.platform() === "win32"
        ? spawnSync("cmd.exe", ["/d", "/c", path.join(binDir, "agy-orchestrator.cmd"), "--version"], {
            encoding: "utf8",
            env: { ...process.env, AGY_TEST_PROFILE_DIR: profile }
          })
        : spawnSync(path.join(binDir, "agy-orchestrator"), ["--version"], {
            encoding: "utf8",
            env: { ...process.env, AGY_TEST_PROFILE_DIR: profile }
          });
    assert.equal(shimExec.status, 0, shimExec.stderr || shimExec.stdout);
    assert.equal(shimExec.stdout.trim(), pkg.version);

    // Idempotent second run
    const install2 = runCli(profile, ["setup"], envWithPath);
    assert.equal(install2.status, 0);
    assert.match(install2.stdout, /up-to-date/);

    // Copy mode upgrade replaces link with clean allowlisted directory
    const installCopy = runCli(profile, ["setup", "--copy"], envWithPath);
    assert.equal(installCopy.status, 0);
    const pluginDest = path.join(profile, ".gemini", "config", "plugins", "agy-orchestrator");
    assert.equal(fs.lstatSync(pluginDest).isSymbolicLink(), false);
    assert.equal(fs.existsSync(path.join(pluginDest, "skills", "orchestrate", "SKILL.md")), true);
    assert.equal(fs.existsSync(path.join(pluginDest, "tests")), false);
    assert.equal(fs.existsSync(path.join(pluginDest, ".git")), false);
    assert.equal(fs.existsSync(path.join(pluginDest, ".github")), false);
    assert.equal(fs.existsSync(path.join(pluginDest, "zensical.toml")), false);
    assert.equal(fs.existsSync(path.join(pluginDest, "SECURITY.md")), false);
    assert.equal(fs.existsSync(path.join(pluginDest, "docs", "plans")), false);
    assert.equal(fs.existsSync(path.join(pluginDest, "docs", "reviews")), false);

    // Uninstall removes plugin and managed shims
    const un = runCli(profile, ["uninstall"], envWithPath);
    assert.equal(un.status, 0);
    assert.equal(fs.existsSync(pluginDest), false);
    assert.equal(fs.existsSync(path.join(binDir, "agy-orchestrator")), false);
    assert.equal(fs.existsSync(path.join(binDir, "agy-orchestrator.cmd")), false);
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

// 2. Unmanaged shim preservation, UTF-8 BOM config.json support, malformed/symlinked config.json fail-closed
{
  const profile = makeProfile();
  try {
    const configDir = path.join(profile, ".gemini", "config");
    const binDir = path.join(profile, ".gemini", "antigravity", "bin");
    fs.mkdirSync(configDir, { recursive: true });
    fs.mkdirSync(binDir, { recursive: true });

    // Malformed config.json fails closed without being modified
    const configJson = path.join(configDir, "config.json");
    const malformedBody = '{"plugins": { broken json';
    fs.writeFileSync(configJson, malformedBody, { mode: 0o600 });
    const badRes = runCli(profile, ["setup"]);
    assert.notEqual(badRes.status, 0);
    assert.match(badRes.stderr, /Configuration error/);
    assert.equal(fs.readFileSync(configJson, "utf8"), malformedBody, "Malformed config.json must stay untouched");

    // Symlinked config.json fails closed (gracefully skipped on unprivileged Windows hosts)
    fs.unlinkSync(configJson);
    const targetCfg = path.join(profile, "outside-config.json");
    fs.writeFileSync(targetCfg, "{}", "utf8");
    let configSymCreated = false;
    try {
      fs.symlinkSync(targetCfg, configJson, "file");
      configSymCreated = true;
    } catch (error) {
      if (os.platform() !== "win32" || !["EPERM", "EACCES"].includes(error.code)) {
        throw error;
      }
    }
    if (configSymCreated) {
      const symRes = runCli(profile, ["setup"]);
      assert.notEqual(symRes.status, 0);
      assert.match(symRes.stderr, /regular non-symlink file/);
      fs.unlinkSync(configJson);
    }

    // UTF-8 BOM valid disabled config + unmanaged extensionless shim preserved on all platforms
    const disabledBody = `\uFEFF${JSON.stringify({ plugins: { "agy-orchestrator": { enabled: false } } }, null, 2)}`;
    fs.writeFileSync(configJson, disabledBody, { mode: 0o600 });
    const unmanagedPath = path.join(binDir, "agy-orchestrator");
    const unmanagedBody = "#!/bin/sh\necho custom-user-tool\n";
    fs.writeFileSync(unmanagedPath, unmanagedBody, { mode: 0o755 });

    const setupRes = runCli(profile, ["setup"]);
    assert.equal(setupRes.status, 0, setupRes.stderr || setupRes.stdout);
    assert.equal(fs.readFileSync(unmanagedPath, "utf8"), unmanagedBody, "Unmanaged shim must not be overwritten");
    assert.equal(fs.readFileSync(configJson, "utf8"), disabledBody, "config.json must not be modified");

    const stRes = runCli(profile, ["status", "--json"]);
    assert.equal(stRes.status, 1);
    const st = JSON.parse(stRes.stdout);
    assert.equal(st.details.config.corrupt, false);
    assert.equal(st.details.config.enabled, false);
    assert.ok(st.details.cliShim.unmanagedConflicts.includes("agy-orchestrator"));

    const unRes = runCli(profile, ["uninstall"]);
    assert.equal(unRes.status, 0, unRes.stderr || unRes.stdout);
    assert.equal(fs.readFileSync(unmanagedPath, "utf8"), unmanagedBody, "Uninstall must preserve unmanaged shim");
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

// 3. Opt-in --retire-loose-skill archival & --restore-loose-skill restoration (directory + dangling symlink + EXDEV fallback)
{
  const profile = makeProfile();
  try {
    const looseDir = path.join(profile, ".gemini", "config", "skills", "orchestrate");
    fs.mkdirSync(looseDir, { recursive: true });
    fs.writeFileSync(path.join(looseDir, "SKILL.md"), "---\nname: orchestrate\n---\nlegacy copy\n", "utf8");

    // Default setup leaves loose skill intact
    assert.equal(runCli(profile, ["setup"]).status, 0);
    assert.equal(fs.existsSync(path.join(looseDir, "SKILL.md")), true);

    // --retire-loose-skill archives outside ~/.gemini/config/skills/
    assert.equal(runCli(profile, ["setup", "--retire-loose-skill"]).status, 0);
    assert.equal(fs.existsSync(looseDir), false);
    const backupDir = path.join(profile, ".gemini", "config", "backups", "agy-orchestrator", "loose-skill-orchestrate");
    assert.equal(fs.existsSync(path.join(backupDir, "SKILL.md")), true);

    // uninstall --restore-loose-skill restores it cleanly
    assert.equal(runCli(profile, ["uninstall", "--restore-loose-skill"]).status, 0);
    assert.equal(fs.existsSync(path.join(looseDir, "SKILL.md")), true);
    assert.equal(fs.readFileSync(path.join(looseDir, "SKILL.md"), "utf8").includes("legacy copy"), true);

    // Dangling symlink loose skill archival and restoration
    fs.rmSync(looseDir, { recursive: true, force: true });
    if (os.platform() !== "win32") {
      fs.symlinkSync("/nonexistent/dangling/orchestrate-target", looseDir);
      assert.equal(runCli(profile, ["setup", "--retire-loose-skill"]).status, 0);
      assert.throws(() => fs.lstatSync(looseDir), { code: "ENOENT" });
      assert.equal(fs.lstatSync(backupDir).isSymbolicLink(), true);
      const stDang = JSON.parse(runCli(profile, ["status", "--json"]).stdout);
      assert.equal(stDang.details.looseSkill.backupExists, true);
      assert.equal(runCli(profile, ["uninstall", "--restore-loose-skill"]).status, 0);
      assert.equal(fs.lstatSync(looseDir).isSymbolicLink(), true);
      assert.equal(fs.readlinkSync(looseDir), "/nonexistent/dangling/orchestrate-target");
    }

    // Simulated EXDEV cross-filesystem fallback on moveFilesystemEntry
    const exdevSrc = path.join(profile, "exdev-src");
    const exdevDest = path.join(profile, "exdev-dest");
    fs.mkdirSync(exdevSrc, { recursive: true });
    fs.writeFileSync(path.join(exdevSrc, "SKILL.md"), "exdev-payload", "utf8");
    await moveFilesystemEntry(exdevSrc, exdevDest, {
      renameImpl: async () => {
        const err = new Error("Cross-device link");
        err.code = "EXDEV";
        throw err;
      }
    });
    assert.equal(fs.existsSync(exdevSrc), false);
    assert.equal(fs.readFileSync(path.join(exdevDest, "SKILL.md"), "utf8"), "exdev-payload");
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

console.log("Lifecycle installer tests passed (symlink, copy, BOM config, unmanaged shim, dangling symlink & EXDEV archive)");
