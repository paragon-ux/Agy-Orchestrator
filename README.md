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

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) offers built-in `Orchestrator` for single-trajectory execution and the Antigravity SDK for custom multi-model pipelines. **`Agy-Orchestrator` (`/orchestrate`) brings explicit multi-role, multi-model orchestration directly into interactive Antigravity chat with zero SDK code**, assigning Antigravity's built-in subagent roles (`research`, `self`, and `browser` when needed) proportionally to each step instead of running parallel agents on routine turns.

In matched four-turn runs on one three-package Node.js benchmark repository, `/orchestrate` caught **8.75 vs. 2.0 / 13** security and edge-case probes on average[^iter2] (**`3.5x` to `9x`** against built-in `Orchestrator` specifically) and used **12.4% to 23.7% fewer total tokens** than built-in `Orchestrator` in both completed matched pairs (**60.1% to 71.2% fewer parent input tokens** in those two pairs; **18.5% to 71.2%** across all three built-in `Orchestrator` pairs), at the cost of **`1.6x` to `2.2x` longer wall-clock time** for review and remediation.

- **`Agy-Orchestrator` (the plugin):** installs and manages orchestration skills for Google Antigravity (`agy` CLI and Desktop IDE) on Linux, macOS, and Windows.
- **`/orchestrate` (the skill):** turns the main session into a coordinator that keeps connected edits together, delegates independent work to right-sized Antigravity subagents only when it pays off, and runs independent read-only review before wrapping up.

![Built-in Orchestrator mode vs. Antigravity with Agy-Orchestrator](docs/assets/native-vs-orchestrator.svg)

## Install and use

You need Node.js 22 or newer and Google Antigravity Desktop IDE or CLI (`agy`) on Linux, macOS, or Windows.

```bash
# Install the plugin and managed CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Antigravity detects the plugin automatically without editing `config.json`. Invoke `/orchestrate` directly in chat with your task:

```text
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic
```

The package runs with zero runtime npm dependencies and installs as a pure-skill plugin with no background daemons, hooks, or MCP servers (`590` bytes of idle frontmatter, roughly `100` to `150` tokens). For `PATH` setup, local git checkouts, archiving a loose copy (`--retire-loose-skill`), and clean uninstallation, read [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

## Competing with built-in `Orchestrator` and the Antigravity SDK

| Google's official baseline ([Antigravity blog](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/)) | Where built-in `Orchestrator` or the SDK leaves a gap | How `/orchestrate` competes (measured in matched runs) |
| :--- | :--- | :--- |
| **Parallel agents on every routine step and static prompt-1 routers:** running parallel frontier agents on every turn slows loops and burns quota, while static routers break as task complexity evolves. | Indiscriminate fan-out wastes tokens (confirmed in our own Iteration 1 run), and static routing fails mid-task when requirements shift. | **Gate-driven proportional spawning with no fixed cap:** spawned **`0` subagents** on Turn 1's routine bug fix, kept coupled Turn 2 edits single-authored through a `45 s` spec pivot with **`1` `research` reviewer**, isolated Turn 3 UI checks on **`1` `flash` `browser` child**, and scaled Turn 4 read-only reviewers to scope (`1` or `2` on ~1.6k lines; subsystem fan-out on larger repos). |
| **Dynamic bidirectional planner/executor inside one trajectory:** built-in `Orchestrator` hands friction back from `Hydrogen` to `Carbon`, reporting `24%` less quota and `19%` faster completion on Terminal-Bench 4.1. | Two measured multi-turn failure modes: (1) **passing unit tests do not trigger execution friction**, so built-in `Orchestrator` passed `70/70` checks and committed without post-edit review (`1/13` to `2/13` adversarial probes across 3 runs); (2) **in-chat planner/executor swaps (`3` to `11` per run) reset prompt cache**, costing `481.5k` to `809.1k` parent input tokens (`183.4k` to `282.6k` on swap turns alone). | **No mid-chat model swaps plus explicit read-only Audit Gates:** cut parent input tokens by **`18.5%` to `71.2%`** across all three built-in `Orchestrator` pairs (`60.1%` to `71.2%` in completed pairs), used **`12.4%` to `23.7%` fewer total tokens** in both completed matched pairs (`551.0k` vs. `628.9k`; `738.5k` vs. `967.7k`), and caught **`3.5x` to `9x`** more security and edge-case probes (`7/13` to `9/13` vs. `1/13` to `2/13`). **Where built-in `Orchestrator` wins:** `1.6x` to `2.2x` faster wall-clock completion (`450 s` to `665 s` vs. `975 s` to `1,072 s`) when passing unit tests is enough. |
| **Explicit multi-model pipelines via the Antigravity SDK:** programmatic workflows pairing `Hydrogen` (triage, search, coding, UI) with `Carbon` (refactors, features, security). | Requires writing and maintaining custom SDK pipeline code outside interactive chat. | **Multi-role, multi-model control directly in chat with zero SDK code:** pairs Antigravity's built-in `research`, `self` (isolated `branch`/`share` worktrees), and `browser` (`flash`) roles with four mechanical hand-back triggers in a pure-skill plugin (`590` bytes idle header). |

## The six-step loop

Unlike `/swarm`, which coordinates peers asynchronously across a shared message board, `/orchestrate` runs a linear sequence and scales helper agents proportionally only at specific gates (mapping, independent packages, review, and multi-unit sign-off):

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
| `1. Map` | Optional read-only `research` helpers (`flash` or `flash_lite`) | Scans large specs or reference repositories in parallel across independent areas before any edits start. Small tasks skip this step. |
| `2. Implement` | Main session (or `self` writers per independent repo/package in separate `branch` or `share` Git worktrees) | Builds each connected unit end to end without unrequested options or hooks. On bug fixes, captures failing-before-fix output first. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, focused tests, and the unit test suite until green, confirming no leftover debug output. Separate worktrees merge back before review begins. |
| `4. Audit Gate` | Read-only `research` reviewers scaled to scope (`pro` or frontier models, plus optional `flash`, no arbitrary cap) | Uses `1` reviewer on compact scopes (up to roughly `2,500` lines across `15` files) to check both security and contract parity. On larger scopes, adds as many specialist reviewers as distinct subsystems or angles warrant, inspecting diffs with read-only `git -C <workspace> diff` commands and structured reports from `references/review-rubric.md`. |
| `5. Triage & fix` | Main planning session (calls `enter_plan_mode` first if running under built-in `Orchestrator`) | Merges findings, resolves conflicts between required specification changes (`Spec`) and optional safety improvements (`Hardening`), checks interactions across shared code paths, compares non-test edits against each finding's estimated changed lines (`Est. LOC`), reruns checks, and keeps internal review verdicts out of tracked docs. |
| `6. Final sign-off` | Read-only `research` reviewers scaled to scope (multi-unit tasks) | Checks deliverables, manifests, checklist items, and write boundaries across units before completion. Single-unit tasks skip this step when Step 4 already covered the scope. |

| Task | Recommendation | Why |
| :--- | :--- | :--- |
| Multi-step feature, cross-layer bug fix, UI check, or security review | Use `/orchestrate` | Proportional subagent gates and independent review catch defects that passing unit tests miss while avoiding mid-chat cache swaps. |
| Speed-first work where passing unit tests is enough | Stay in built-in `Orchestrator` | Built-in mode skips post-edit review and finished `1.6x` to `2.2x` faster in completed matched runs. |
| Single-file tweak, copy edit, quick lookup, or prototype | Skip `/orchestrate` | Extra coordination and review add wait time without enough risk to pay off. |

For model selection rules, tier mappings, representative non-exhaustive workflows, and the four conditions where a worker stops and hands work back to the main session, read [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/).

## Proportional subagent assignment in practice

Rather than imposing a fixed agent cap or fanning out on every prompt, `/orchestrate` assigns Antigravity's built-in subagent roles (`research`, `self`, and `browser`) turn by turn as each step's scope requires. The two completed matched pairs against built-in `Orchestrator` show the exact spawn progression across four distinct turns:

| Benchmark turn & task shape | Built-in `Orchestrator` (Iter 3 / Iter 2) | `/orchestrate` `v1.0.0` (Iter 3: `4` sessions) | `/orchestrate` pre-freeze (Iter 2: `5` sessions) | Proportional decision shown |
| :--- | :--- | :--- | :--- | :--- |
| **Turn 1:** Single-module regex bug fix (tests already green) | `0` subagents (`81 s` / `87 s`) | **`0` subagents** (`0` rubric reads, `107 s`) | **`0` subagents** (`0` rubric reads, `88 s`) | Routine single-module fix stays in the main session; zero wasted fan-out. |
| **Turn 2:** Coupled 3-package feature + `45 s` mid-flight pivot | `0` subagents (`101 s` / `178 s`) | **`1` `research`** reviewer (`Helium XHigh`, `99.4k` tok) | **`1` `research`** reviewer (`Helium XHigh`, `91.2k` tok) | Coupled packages stay single-authored (`0` `self` writers); `1` read-only reviewer audits the pivoted contract. |
| **Turn 3:** Live Relay Console UI check against PNG mockup | `1` `browser` (`flash`, `72.5k` / `68.3k` tok; `148 s` / `226 s`) | **`1` `browser`** (`flash`, `70.1k` tok, `174 s`) | **`1` `browser`** (`flash`, `78.8k` tok, `199 s`, `-27 s` vs. native) | Isolates DOM and visual checks on `flash` instead of burning `XHigh` tokens or main context. |
| **Turn 4:** Full-repo security, parity, and dedup audit (~1.6k LOC) | `0` subagents (`120 s` / `174 s`) -> **`2/13` / `1/13`** probes | **`1` `research`** reviewer (`Helium XHigh`, `96.5k` tok; `0` Step 6) -> **`7/13`** (`12` fixes) | **`2` `research`** specialists (`Helium XHigh`, `235.0k` tok; `0` Step 6) -> **`9/13`** | Scales reviewers to scope and depth; skips Step 6 sign-off when Step 4 already covered the single repo. |
| **4-turn total** | **`628.9k` / `967.7k` tok**, `2/13` / `1/13` probes (`450 s` / `665 s`) | **`551.0k` tok (`-12.4%`)**, **`7/13` (`3.5x`)** (`975 s`) | **`738.5k` tok (`-23.7%`)**, **`9/13` (`9x`)** (`1,072 s`) | Beat built-in `Orchestrator` on **both** total tokens and defect recall in both completed pairs. |

- **Empirical proof of what happens when you over-spawn:** In Iteration 1 (before coupled-package and compact-scope guards), splitting coupled Turn 2 packages across `2` `self` writers plus `2` `research` auditors and running `3` Turn 4 auditors (`9` sessions, `1,133.7k` tokens) pushed recall to `10/13` (`3.3x` standalone `Neon`'s `3/13`), but introduced two Turn 2 interface regressions (`resetsDrawerOnSecondUpload`, `deliveredHasDefaultMetadata`). In Follow-up 2.5 (interrupted on Turn 3 by a Hub-window error), adding an extra Step 6 full-repo pass spent `+109.2k` tokens (`1,030.8k` total, `+30.7%` vs. native) without improving past `9/13`.
- **No arbitrary cap on larger scopes:** On this compact `~1,600`-line monorepo, proportional sizing stayed at `0` -> `1` -> `1` -> `1` or `2`. On larger repositories (`> ~2,500` lines or `> ~15` files) or independent packages and repos, the same gates fan out parallel `research` mappers, isolated `self` writers in `branch`/`share` worktrees, and specialist reviewers per subsystem as needed.
- **Concrete Turn 4 result (`14/14` existing tests already passing):** In Iteration 3 Turn 4, one read-only `research` reviewer (`0` edits, `0` test runs) returned `12` cited security, cross-package parity, and documentation findings. Confirmed fixes brought tests from `14` to `18`, and unresolved risks were reported ([detailed fix list](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/#example-audit-fixes)).

![Adversarial recall vs. total tokens across four matched runs](docs/assets/orchestrator-benchmark.svg)

**Benchmark scope and tradeoffs:** All `8` runs (`4` matched pairs) passed the `70 / 70` standard checks on **one** four-turn Node.js webhook relay workflow where independent review mattered most. Other shapes (large-repo mapping, multi-repo ports, and long refactors) are not benchmarked yet. Across the four `/orchestrate` runs, trimming reviewer count cut token cost directly at the expense of probes caught with diminishing returns beyond two Turn 4 reviewers (`7/13` with `2`, `9/13` with `3` to `4`, and `10/13` with `5` reviewers, leaving `3` to `6` probes unfixed per run), and total tokens ran `1.13x` to `2.33x` a single standalone `Neon` run. Read [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/) for the full matched tables, turn-by-turn breakdown, `13`-probe matrix, and caveats.

## Guides

Full documentation lives at [paragon-ux.github.io/Agy-Orchestrator](https://paragon-ux.github.io/Agy-Orchestrator/):

| Goal | Guide |
| :--- | :--- |
| Install, configure `PATH`, retire a loose skill, or uninstall | [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/) |
| Read the six-step process, model choices, review rubric, and when workers return work | [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/) |
| Understand delegation rules, cache behavior, shell limits, and split-host browser staging | [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/) |
| Inspect all matched runs, turn-by-turn spawn tables, caveats, and the example audit fix list | [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/) |
| Look up CLI subcommands, flags, exit codes, and `plugin.json` fields | [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/) |
| Run packaging checks, preflight, test suites, and tag releases | [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/) |

## Related projects

Agy-Squad, Agy-Orchestrator, and Agy-Context-Saver are standalone Antigravity plugins. Each works on its own, and all three are compatible when installed together.

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) ([docs](https://paragon-ux.github.io/Agy-Squad/)) adds `/swarm` and subagent teams (parallel, asynchronous boards) with bounded squads, read-only reviewers, and SHA-256 audited reports.
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver) ([docs](https://paragon-ux.github.io/Agy-Context-Saver/)) adds Core ACS and ACS-Transcript for bounded reads, trimmed command output, and transcript recall.

## License

MIT License. Copyright (c) 2026 paragon-ux.

[^iter2]: The pre-freeze Iteration 2 raw scorecard recorded `7 / 13` before two overly literal probe predicates were fixed (verified `9 / 13` against the repository code; `8.25 / 13` raw four-run average vs. `8.75 / 13` verified). See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).
