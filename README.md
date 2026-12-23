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

Type `/orchestrate` followed by your task in Google Antigravity. Your current chat becomes the coordinator. It makes connected edits itself in one session, hands independent pieces to Antigravity's built-in `research`, `self`, and `browser` subagents only when the work really splits, and, on work big enough to need it, ends with a read-only review by separate reviewers before it calls the task done, even when your tests already pass.

- **Use it** for changes that touch several files or packages and that you want checked by something other than the model that wrote them.
- **Expect extra time on big tasks.** Small fixes stay in your main session with no subagents. When it does add review, a full benchmark run took 1.6x to 2.2x longer than built-in `Orchestrator`.
- **It asks once before spawning subagents.** If you have not said which model the subagents should use, it asks one short question and recommends a split: faster models for mapping and mechanical checks, stronger ones for security, parity, and sign-off. If you do not answer, or the run is unattended, subagents inherit your current model.
- **Setup is one command.** There is no other command to learn. Type `/orchestrate`.

## Quickstart

You need Node.js 22 or newer and Google Antigravity Desktop IDE or CLI (`agy`) on Linux, macOS, or Windows.

```bash
# Install the plugin and managed CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Reload Antigravity Desktop IDE (or open a new `agy` session) after setup finishes. Antigravity detects the plugin automatically without editing `config.json`. Invoke `/orchestrate` directly in chat:

```text
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic
```

For `PATH` setup, local Git checkouts, archiving an earlier loose copy (`--retire-loose-skill`), and clean uninstallation, read [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

## What's in the package

Agy-Orchestrator brings explicit multi-role, multi-model orchestration directly into Google Antigravity chat on Linux, macOS, and Windows (Node.js 22 or newer, zero runtime npm dependencies, zero Antigravity SDK pipeline code). Instead of fanning out parallel agents on every routine turn or swapping models mid-chat, it keeps connected edits inside one coordinator session and assigns Antigravity's built-in subagents (`research`, `self`, and `browser`) only when a step's scope calls for them.

- **`Agy-Orchestrator` (plugin):** Installs and manages orchestration skills for Google Antigravity (`agy` CLI and Desktop IDE) with 590 bytes of idle frontmatter and no background daemons, hooks, or MCP servers.
- **`/orchestrate` (skill):** Turns your active session into a coordinator that keeps coupled edits together, delegates independent work to right-sized subagents at explicit gates, and runs read-only review before wrapping up.

## How `/orchestrate` works

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) covers two built-in options: native `Orchestrator` (a dynamic planner/executor loop inside one chat) and custom multi-model pipelines in the Antigravity SDK. `/orchestrate` fills the interactive middle ground without SDK boilerplate:

- Keeps coupled edits in one warm coordinator session so mid-chat planner/executor swaps do not reset prompt cache.
- Assigns Antigravity's built-in `research`, `self` (isolated `branch` or `share` Git worktrees), and `browser` (`flash`) subagents proportionally at explicit gates, with no arbitrary agent cap on large repositories.
- Runs independent read-only review gates even when local unit tests already pass, and defines four hand-back triggers so blocked or ambiguous subagent edits return to the coordinator.

![Built-in Orchestrator mode vs. Antigravity with Agy-Orchestrator](docs/assets/native-vs-orchestrator.svg)

### The six-step loop

Unlike `/swarm`, which coordinates peers asynchronously across a shared message board, `/orchestrate` runs a linear sequence and spawns helpers only at specific gates:

```mermaid
flowchart LR
    S1["1. Map (optional gate)"] --> S2["2. Implement"]
    S2 --> S3["3. Verify locally"]
    S3 --> S4["4. Audit Gate (scaled to scope)"]
    S4 --> S5["5. Triage and fix"]
    S5 --> S6["6. Final sign-off (multi-unit)"]
```

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | Optional read-only `research` (`flash` or `flash_lite`) | Scans large specs or reference repos in parallel before editing. Small tasks skip this step. |
| `2. Implement` | Main session (or `self` writers in separate Git worktrees for independent units) | Builds each connected unit end to end. Bug fixes capture failing output before editing. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, and tests until green. Separate worktrees merge back before review. |
| `4. Audit Gate` | Read-only `research` reviewers scaled to scope | Uses 1 reviewer on compact scopes (up to ~2,500 lines across 15 files) and adds specialist reviewers per subsystem on larger scopes, checking diffs against `references/review-rubric.md`. |
| `5. Triage & fix` | Main coordinator | Merges findings, resolves required spec fixes vs. optional hardening, checks edit bounds, and reruns verification. |
| `6. Final sign-off` | Read-only `research` reviewers (multi-unit tasks) | Verifies cross-unit manifests, checklists, and boundaries. Single-unit tasks skip this when Step 4 already covered the scope. |

For model tier routing, representative workflows, and the four hand-back conditions, read [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/).

### When to use `/orchestrate`

| Task | Recommendation | Why |
| :--- | :--- | :--- |
| Multi-step feature, cross-layer bug fix, UI check, or security review | Use `/orchestrate` | Proportional subagent gates and read-only review catch defects that passing unit tests miss while avoiding mid-chat cache swaps. |
| Speed-first work where passing unit tests is enough | Stay in built-in `Orchestrator` | Built-in mode skips post-edit review and finished `1.6x` to `2.2x` faster in completed matched runs. |
| Single-file tweak, copy edit, quick lookup, or prototype | Skip `/orchestrate` | Extra review and coordination add wait time without enough risk to pay off. |

---

## Benchmarks vs. built-in `Orchestrator`

In four matched four-turn runs (`8` runs total, all `70 / 70` on standard functional checks) on a three-package Node.js webhook relay benchmark, `/orchestrate` caught `8.75` vs. `2.0 / 13` adversarial security and edge-case probes on average[^iter2] (`3.5x` to `9x` against built-in `Orchestrator` specifically) and used `12.4%` to `23.7%` fewer total tokens in both completed matched pairs (`60.1%` to `71.2%` fewer parent input tokens in those two pairs; `18.5%` to `71.2%` across all three built-in `Orchestrator` pairs), at `1.6x` to `2.2x` longer wall-clock time for review and remediation.

![Adversarial recall vs. total tokens across four matched runs](docs/assets/orchestrator-benchmark.svg)

| Turn & task shape | Built-in `Orchestrator` (Iter 3 / Iter 2) | `/orchestrate` `v1.0.0` (Iter 3) | `/orchestrate` pre-freeze (Iter 2) | Proportional decision |
| :--- | :--- | :--- | :--- | :--- |
| Turn 1: single-module regex bug fix | `0` subagents (`81 s` / `87 s`) | `0` subagents (`107 s`) | `0` subagents (`88 s`) | Keeps routine fixes in the main session. |
| Turn 2: coupled 3-package feature + `45 s` pivot | `0` subagents (`101 s` / `178 s`) | `1` `research` reviewer (`99.4k` tok) | `1` `research` reviewer (`91.2k` tok) | Keeps coupled edits single-authored; audits the pivoted contract. |
| Turn 3: live UI check against PNG mockup | `1` `browser` (`flash`, `72.5k` / `68.3k` tok) | `1` `browser` (`flash`, `70.1k` tok) | `1` `browser` (`flash`, `78.8k` tok) | Isolates DOM and visual checks on `flash`. |
| Turn 4: full-repo security & parity audit (~1.6k LOC) | `0` subagents -> `2/13` / `1/13` probes | `1` `research` reviewer -> `7/13` (`12` fixes) | `2` `research` reviewers -> `9/13` | Scales reviewers to scope; skips redundant Step 6 sign-off. |
| 4-turn total | `628.9k` / `967.7k` tok (`450 s` / `665 s`) | `551.0k` tok (`-12.4%`), `7/13` (`975 s`) | `738.5k` tok (`-23.7%`), `9/13` (`1,072 s`) | Lower total tokens and higher recall; longer wall-clock time. |

These runs measure one four-turn Node.js workflow where independent review mattered most. Other shapes (large-repo mapping, multi-repo ports, and long refactors) are not benchmarked yet. Trimming reviewer count cuts token cost at the expense of probes caught (`3` to `6` probes still remained unfixed per run), and total tokens ran `1.13x` to `2.33x` a single standalone `Neon` run. Read [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/) for the full matched scorecards, Iteration 1 over-spawning regressions, `13`-probe matrix, and example audit fixes.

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

[^iter2]: The pre-freeze Iteration 2 raw scorecard recorded `7 / 13` before two overly literal probe predicates were fixed (verified `9 / 13` against the repository code; `8.25 / 13` raw four-run average vs. `8.75 / 13` verified). See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).
