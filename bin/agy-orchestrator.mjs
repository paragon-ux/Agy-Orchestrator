#!/usr/bin/env node

/**
 * Agy-Orchestrator CLI (v1.0.0)
 *
 * Zero-dependency CLI for installing, auditing, and managing the
 * Agy-Orchestrator plugin and /orchestrate skill in Google Antigravity.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertSupportedNodeVersion,
  runInstall,
  runStatus,
  runUninstall
} from "../scripts/install-register.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");
const pkgPath = path.join(repoRoot, "package.json");
const skillPath = path.join(repoRoot, "skills", "orchestrate", "SKILL.md");

const ALLOWED_FLAGS = {
  setup: new Set(["--check", "--copy", "--retire-loose-skill", "--silent"]),
  status: new Set(["--json", "--silent"]),
  uninstall: new Set(["--restore-loose-skill", "--silent"]),
  "skill-path": new Set([])
};

process.stdout.on("error", (err) => {
  if (err?.code === "EPIPE" || (err?.code === "ENOTCONN" && err.syscall === "write")) process.exit(0);
  throw err;
});

function getVersion() {
  try {
    return JSON.parse(fs.readFileSync(pkgPath, "utf8")).version || "1.0.0";
  } catch {
    return "1.0.0";
  }
}

function printHelp() {
  const version = getVersion();
  console.log(`Agy-Orchestrator CLI (v${version})

Usage:
  agy-orchestrator <command> [options]

Commands:
  setup [options]     Install or synchronize the Agy-Orchestrator plugin and CLI shim
                      Flags: --check (read-only), --copy, --retire-loose-skill, --silent
  status [--json]     Verify plugin installation, skill files, CLI shim, and enablement
  uninstall [options] Remove the plugin link/copy and managed CLI shim
                      Flags: --restore-loose-skill, --silent
  skill-path          Print the resolved path to bundled skills/orchestrate/SKILL.md
  --help | -h         Show CLI usage help
  --version | -v      Print CLI version

Examples:
  npx --package=agy-orchestrator agy-orchestrator setup
  agy-orchestrator status
  agy-orchestrator status --json
  agy-orchestrator uninstall
`);
}

function validateCommandArgs(canonicalCmd, restArgs) {
  const allowed = ALLOWED_FLAGS[canonicalCmd];
  for (const arg of restArgs) {
    if (arg.startsWith("-")) {
      if (!allowed.has(arg)) {
        throw new Error(`Unknown option '${arg}' for '${canonicalCmd}'. Run 'agy-orchestrator --help' for usage.`);
      }
    } else {
      throw new Error(`Unexpected argument '${arg}' for '${canonicalCmd}'. Run 'agy-orchestrator --help' for usage.`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const first = args[0] || "";
  const rest = args.slice(1);
  const has = (flag) => rest.includes(flag);

  if (!first || first === "--help" || first === "-h" || first === "help" || has("--help") || has("-h")) {
    printHelp();
    return;
  }
  if (first === "--version" || first === "-v" || first === "version") {
    if (rest.length > 0) {
      throw new Error(`Unexpected argument '${rest[0]}' for '${first}'.`);
    }
    console.log(getVersion());
    return;
  }

  assertSupportedNodeVersion();

  if (first === "setup" || first === "install") {
    validateCommandArgs("setup", rest);
    await runInstall({
      checkOnly: has("--check"),
      forceCopyFallback: has("--copy"),
      retireLooseSkill: has("--retire-loose-skill"),
      silent: has("--silent")
    });
    return;
  }

  if (first === "status" || first === "health") {
    validateCommandArgs("status", rest);
    const status = runStatus({
      json: has("--json"),
      silent: has("--silent")
    });
    process.exitCode = status.isComplete ? 0 : 1;
    return;
  }

  if (first === "uninstall" || first === "remove") {
    validateCommandArgs("uninstall", rest);
    await runUninstall({
      restoreLooseSkill: has("--restore-loose-skill"),
      silent: has("--silent")
    });
    return;
  }

  if (first === "skill-path") {
    validateCommandArgs("skill-path", rest);
    console.log(skillPath);
    return;
  }

  console.error(`Unknown command: ${first}\nRun 'agy-orchestrator --help' for usage.`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
