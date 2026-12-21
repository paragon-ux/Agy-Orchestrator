#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cliBin = path.join(root, "bin", "agy-orchestrator.mjs");
const registerScript = path.join(root, "scripts", "install-register.mjs");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), "agy-orch-cli-test-"));
const runCli = (args) =>
  spawnSync(process.execPath, [cliBin, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, AGY_TEST_PROFILE_DIR: tmpProfile }
  });

const runRegister = (args) =>
  spawnSync(process.execPath, [registerScript, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, AGY_TEST_PROFILE_DIR: tmpProfile }
  });

try {
  const ver = runCli(["--version"]);
  assert.equal(ver.status, 0);
  assert.equal(ver.stdout.trim(), pkg.version);

  const verExtra = runCli(["--version", "extra"]);
  assert.equal(verExtra.status, 1);

  const help = runCli(["--help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Agy-Orchestrator CLI/);
  assert.match(help.stdout, /setup \[options\]/);

  const sp = runCli(["skill-path"]);
  assert.equal(sp.status, 0);
  assert.equal(sp.stdout.trim(), path.join(root, "skills", "orchestrate", "SKILL.md"));
  assert.ok(fs.existsSync(sp.stdout.trim()));

  const statusEmpty = runCli(["status", "--json"]);
  assert.equal(statusEmpty.status, 1);
  const parsedEmpty = JSON.parse(statusEmpty.stdout);
  assert.equal(parsedEmpty.isInstalled, false);
  assert.equal(parsedEmpty.isComplete, false);

  // Unknown flags fail closed with zero disk mutations
  for (const badArgs of [
    ["setup", "--chek"],
    ["setup", "unexpected-arg"],
    ["status", "--bogus"],
    ["uninstall", "--bogus"],
    ["skill-path", "--bogus"]
  ]) {
    const res = runCli(badArgs);
    assert.equal(res.status, 1, `Expected failure for ${badArgs.join(" ")}`);
    assert.match(res.stderr, /Unknown option|Unexpected argument/);
  }
  const badReg = runRegister(["--dry-run"]);
  assert.equal(badReg.status, 1);
  assert.match(badReg.stderr, /Unknown option/);
  assert.equal(fs.existsSync(path.join(tmpProfile, ".gemini")), false);

  const checkRes = runCli(["setup", "--check"]);
  assert.equal(checkRes.status, 0);
  assert.match(checkRes.stdout, /Zero changes written/);
  assert.equal(fs.existsSync(path.join(tmpProfile, ".gemini")), false);

  // Install into tmpProfile, then verify subcommand --help never mutates or uninstalls
  assert.equal(runCli(["setup"]).status, 0);
  const pluginDest = path.join(tmpProfile, ".gemini", "config", "plugins", "agy-orchestrator");
  assert.equal(fs.existsSync(pluginDest), true);

  for (const subHelp of [
    ["uninstall", "--help"],
    ["remove", "-h"],
    ["status", "--help"],
    ["skill-path", "--help"]
  ]) {
    const h = runCli(subHelp);
    assert.equal(h.status, 0, `${subHelp.join(" ")} should exit 0`);
    assert.match(h.stdout, /Usage:/);
  }
  assert.equal(fs.existsSync(pluginDest), true, "uninstall --help must never remove the installed plugin");

  const bad = runCli(["nonexistent-subcommand"]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Unknown command/);

  console.log("CLI dispatch, flag validation, and subcommand --help safety tests passed");
} finally {
  fs.rmSync(tmpProfile, { recursive: true, force: true });
}
