<p align="center">
  <img src="assets/logo.svg" width="140" alt="Agy-Orchestrator octagonal gate crest enclosing a coordinator node and three subagent lanes">
</p>

<h1 align="center">Agy-Orchestrator</h1>

<p align="center"><strong>Keep coupled edits in one session. Delegate when work splits.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/agy-orchestrator"><img src="https://img.shields.io/npm/v/agy-orchestrator.svg" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/"><img src="https://img.shields.io/badge/docs-Zensical-0e7490.svg" alt="Docs"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml"><img src="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml/badge.svg" alt="CI"></a>
</p>

Agy-Orchestrator adds one command to Google Antigravity: `/orchestrate`. Type it followed by your task. Your current chat becomes the coordinator. It makes connected edits itself, hands independent pieces to Antigravity's built-in `research`, `self`, and `browser` subagents only when the work really splits, and on larger changes ends with a read-only review by separate reviewers, even when your tests already pass.

## Quickstart

You need Node.js 22 or newer and Google Antigravity Desktop IDE or CLI (`agy`) on Linux, macOS, or Windows.

```bash
# Install the plugin and managed CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Reload Antigravity Desktop IDE, or open a new `agy` session. Antigravity detects the plugin on its own. Then run it in chat:

```text
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic
```

Setup copies the plugin into `~/.gemini/config/plugins/agy-orchestrator` and adds a CLI shim. It never writes `config.json`, `hooks.json`, or `mcp_config.json`. To remove the plugin and the shim, run `npx --package=agy-orchestrator agy-orchestrator uninstall`. For `PATH` setup, local Git checkouts, and archiving an earlier loose copy of the skill, read [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

## What you get

- Small fixes stay in your main session with zero or one subagent. Reviewers and extra models appear only when the work is big enough to need them.
- Connected changes across several files or packages are written by one session, so parallel writers do not collide on shared code. Separate writers run in isolated Git worktrees, and only for independent packages or repos.
- A read-only reviewer with fresh context checks the diff against a bundled rubric before the task is done. Compact scopes (up to about 2,500 lines across 15 files) get one reviewer. Larger scopes get specialists per subsystem.
- It asks one short question before it spawns subagents. If you have not said which model they should use, it recommends faster models for mapping and mechanical checks and stronger ones for security, parity, and sign-off. If you do not answer, or the run is unattended, subagents inherit your current model.
- It adds no background daemons, hooks, or MCP servers, and no runtime npm dependencies. The skill's always-loaded frontmatter is about 590 bytes.

On one four-turn Node.js benchmark, `/orchestrate` caught 8.75 of 13 adversarial probes on average against 2.0 for the baselines, in 1.6x to 2.2x the wall-clock time of built-in `Orchestrator`. Scope and caveats are in [Benchmarks](#benchmarks-vs-built-in-orchestrator).

## When to use it

| Task | Recommendation | Why |
| :--- | :--- | :--- |
| Multi-step feature, cross-layer bug fix, UI check, or security review | Use `/orchestrate` | Read-only review catches defects that passing unit tests miss, and coupled edits stay with one author. |
| Speed-first work where passing unit tests is enough | Stay in built-in `Orchestrator` | Built-in mode skips post-edit review and finished `1.6x` to `2.2x` faster in completed matched runs. |
| Single-file tweak, copy edit, quick lookup, or prototype | Skip `/orchestrate` | Extra review and coordination add wait time without enough risk to pay off. |

## How `/orchestrate` works

`/orchestrate` runs a linear six-step loop and spawns helpers only at specific gates. Unlike `/swarm`, which coordinates peers asynchronously across a shared message board, it keeps one coordinator in charge.

```mermaid
flowchart LR
    S1["1. Map (optional gate)"] --> S2["2. Implement"]
    S2 --> S3["3. Verify locally"]
    S3 --> S4["4. Audit gate (scaled to scope)"]
    S4 --> S5["5. Triage and fix"]
    S5 --> S6["6. Final sign-off (multi-unit)"]
```

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | Optional read-only `research` (`flash` or `flash_lite`) | Scans large specs or reference repos in parallel before editing. Small tasks skip this step. |
| `2. Implement` | Main session (or `self` writers in separate Git worktrees for independent units) | Builds each connected unit end to end. Bug fixes capture failing output before editing. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, and tests until green. Separate worktrees merge back before review. |
| `4. Audit gate` | Read-only `research` reviewers scaled to scope | Checks diffs against `references/review-rubric.md`. One reviewer on compact scopes, specialists per subsystem on larger ones. |
| `5. Triage & fix` | Main coordinator | Merges findings, separates required spec fixes from optional hardening, checks edit bounds, and reruns verification. |
| `6. Final sign-off` | Read-only `research` reviewers (multi-unit tasks) | Verifies cross-unit manifests, checklists, and boundaries. Single-unit tasks skip this when step 4 already covered the scope. |

Delegated writers get four mechanical hand-back triggers, so blocked or ambiguous edits return to the coordinator. For model tiers, representative workflows, and the triggers in full, read [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/).

### Compared with built-in Orchestrator

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) covers two built-in options: native `Orchestrator`, a planner/executor loop inside one chat, and custom multi-model pipelines in the Antigravity SDK. `/orchestrate` sits between them. It runs in interactive chat and needs no SDK code.

- It keeps coupled edits in one coordinator session. The benchmark telemetry logged repeated prompt-cache resets from planner/executor swaps in built-in `Orchestrator` runs.
- It runs an independent read-only review even when local tests already pass. Built-in `Orchestrator` committed code after passing tests without a post-edit review in the benchmark.

![Built-in Orchestrator mode vs. Antigravity with Agy-Orchestrator](docs/assets/native-vs-orchestrator.svg)

---

## Benchmarks vs. built-in `Orchestrator`

In four matched four-turn runs (`8` runs total, all `70 / 70` on standard functional checks) on a three-package Node.js webhook relay benchmark, `/orchestrate` caught `8.75` vs. `2.0 / 13` adversarial security and edge-case probes on average[^iter2] (`3.5x` to `9x` against built-in `Orchestrator` specifically) and used `12.4%` to `23.7%` fewer total tokens in both completed matched pairs (`60.1%` to `71.2%` fewer parent input tokens in those two pairs; `18.5%` to `71.2%` across all three built-in `Orchestrator` pairs), at `1.6x` to `2.2x` longer wall-clock time for review and remediation.

![Adversarial recall vs. total tokens across four matched runs](docs/assets/orchestrator-benchmark.svg)

| Turn & task shape | Built-in `Orchestrator` (Iter 3 / Iter 2) | `/orchestrate` `v1.0.0` (Iter 3) | `/orchestrate` pre-freeze (Iter 2) | Proportional decision |
| :--- | :--- | :--- | :--- | :--- |
| Turn 1: single-module regex bug fix | `0` subagents (`81 s` / `87 s`) | `0` subagents (`107 s`) | `0` subagents (`88 s`) | Keeps routine fixes in the main session. |
| Turn 2: coupled 3-package feature + `45 s` pivot | `0` subagents (`101 s` / `178 s`) | `1` `research` reviewer (`99.4k` tok) | `1` `research` reviewer (`91.2k` tok) | Keeps coupled edits single-authored; audits the pivoted contract. |
| Turn 3: live UI check against PNG mockup | `1` `browser` (`flash`, `72.5k` / `68.3k` tok) | `1` `browser` (`flash`, `70.1k` tok) | `1` `browser` (`flash`, `78.8k` tok) | Isolates DOM and visual checks on `flash`. |
| Turn 4: full-repo security & parity audit (~1.6k LOC) | `0` subagents -> `2/13` / `1/13` probes | `1` `research` reviewer -> `7/13` (`12` fixes) | `2` `research` reviewers -> `9/13` | Scales reviewers to scope; skips redundant step 6 sign-off. |
| 4-turn total | `628.9k` / `967.7k` tok (`450 s` / `665 s`) | `551.0k` tok (`-12.4%`), `7/13` (`975 s`) | `738.5k` tok (`-23.7%`), `9/13` (`1,072 s`) | Lower total tokens and higher recall; longer wall-clock time. |

These runs measure one four-turn Node.js workflow where independent review mattered most. Other shapes (large-repo mapping, multi-repo ports, and long refactors) are not benchmarked yet. Trimming reviewer count cuts token cost at the expense of probes caught (`3` to `6` probes still remained unfixed per run), and total tokens ran `1.13x` to `2.33x` a single standalone `Neon` run. Read [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/) for the full matched scorecards, the early over-spawning regressions, the `13`-probe matrix, and example audit fixes.

---

## Documentation

Read the full documentation at [paragon-ux.github.io/Agy-Orchestrator](https://paragon-ux.github.io/Agy-Orchestrator/):

- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/): install, configure `PATH`, retire a loose skill, or uninstall.
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/): six-step process, model choices, review rubric, and hand-back triggers.
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/): delegation rules, prompt-cache behavior, read-only shell limits, and split-host browser staging.
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/): matched runs, turn-by-turn tables, caveats, and example audit fixes.
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/): subcommands, flags, exit codes, and `plugin.json` fields.
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/): packaging checks, preflight, test suites, and tag releases.

## Related projects

Agy-Squad, Agy-Orchestrator, and Agy-Context-Saver are standalone Antigravity plugins. Each works on its own, and all three are compatible when installed together.

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) ([docs](https://paragon-ux.github.io/Agy-Squad/)) adds `/swarm` and subagent teams (parallel, asynchronous boards) with bounded squads, read-only reviewers, and SHA-256 audited reports.
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver) ([docs](https://paragon-ux.github.io/Agy-Context-Saver/)) adds Core ACS and ACS-Transcript for bounded reads, trimmed command output, and transcript recall.

## License

MIT License. Copyright (c) 2026 paragon-ux.

[^iter2]: The pre-freeze Iteration 2 raw scorecard recorded `7 / 13` before two overly literal probe predicates were fixed (verified `9 / 13` against the repository code; `8.75 / 13` verified vs. `8.25 / 13` raw four-run average). See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).
