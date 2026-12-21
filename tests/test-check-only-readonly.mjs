#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registerScript = path.join(root, "scripts", "install-register.mjs");

// Clean non-existent profile: --check must write zero directories or files
const cleanHome = path.join(os.tmpdir(), `agy-orch-readonly-${process.pid}-${Date.now()}`);
try {
  const res = spawnSync(process.execPath, [registerScript, "--check"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, AGY_TEST_PROFILE_DIR: cleanHome }
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.equal(fs.existsSync(cleanHome), false, "--check must not create profile directories");
} finally {
  fs.rmSync(cleanHome, { recursive: true, force: true });
}

// Populated profile: --check must leave exact byte contents and directory entries untouched
const popHome = fs.mkdtempSync(path.join(os.tmpdir(), "agy-orch-readonly-pop-"));
try {
  const cfgDir = path.join(popHome, ".gemini", "config");
  fs.mkdirSync(cfgDir, { recursive: true });
  const cfgPath = path.join(cfgDir, "config.json");
  const raw = '{"plugins":{"other-plugin":{"enabled":true}}}\n';
  fs.writeFileSync(cfgPath, raw, { mode: 0o600 });

  const res = spawnSync(process.execPath, [registerScript, "--check"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, AGY_TEST_PROFILE_DIR: popHome }
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.equal(fs.readFileSync(cfgPath, "utf8"), raw);
  assert.deepEqual(fs.readdirSync(cfgDir), ["config.json"]);
} finally {
  fs.rmSync(popHome, { recursive: true, force: true });
}

console.log("Read-only --check isolation tests passed");
