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

Agy-Orchestrator adds `/orchestrate` to Google Antigravity (`agy` CLI and Desktop IDE on Linux, macOS, and Windows). It covers the full multi-step coding, mapping, browser UI, and audit workflow alongside built-in `Orchestrator` using Antigravity's native `research`, `self`, and `browser` subagents with zero SDK pipeline code. Instead of unpredictable fan-out or mid-chat planner/executor cache swaps, it keeps connected edits inside one coordinator session and runs a deliberate six-step loop (`Map` -> `Implement` -> `Verify locally` -> `Audit gate` -> `Triage & fix` -> `Final sign-off`) that ends with independent read-only review on larger changes, even when tests already pass.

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

Setup links or copies the plugin into `~/.gemini/config/plugins/agy-orchestrator` and adds a CLI shim in `~/.gemini/antigravity/bin`. It never writes `config.json`, `hooks.json`, or `mcp_config.json`. To remove the plugin and the shim, run `npx --package=agy-orchestrator agy-orchestrator uninstall`. For `PATH` setup, local Git checkouts, and archiving an earlier loose copy of the skill (`--retire-loose-skill`), read [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

## What you get

- Small fixes stay in your main session with zero or one subagent. Reviewers and extra models appear only when the work is big enough to need them.
- Connected changes across several files or packages stay with one session so parallel writers do not collide on shared seams. Separate `self` writers run in isolated Git worktrees, and only for independent packages or repos with locked interfaces.
- Independent read-only `research` reviewers check diffs with fresh context against `skills/orchestrate/references/review-rubric.md` before finishing. Compact scopes (up to roughly 2,500 inspected lines across 15 files) get one reviewer; larger scopes fan out to specialists per subsystem or angle.
- Model routing acts as the core execution strategy. `/orchestrate` assigns mapping, inventories, and mechanical checks to faster tiers (`flash_lite`/`flash`, `Gemini Helium`/`Hydrogen`) and reserves stronger models (`pro`, standalone `Gemini Neon`/`Carbon`) for parity, security, and sign-off without resetting the coordinator's prompt cache. Before spawning subagents, it asks one concise question when model preferences are unspecified; if you do not answer, or the run is unattended, subagents inherit your current model (`browser` defaults to `flash`).
- It adds no background daemons, hooks, MCP servers, or runtime npm dependencies. The skill's always-loaded frontmatter is about 590 bytes.

On one four-turn Node.js benchmark, `/orchestrate` caught 8.75 of 13 adversarial probes on average against 2.0 for the baselines, in 1.6x to 2.2x the wall-clock time of built-in `Orchestrator`. Scope and caveats are in [Benchmarks](#benchmarks-vs-built-in-orchestrator).

## When to use `/orchestrate`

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
| `5. Triage & fix` | Main coordinator | Merges findings, separates required spec fixes from optional hardening, checks remediation diff size against accepted estimates, and reruns verification. |
| `6. Final sign-off` | Read-only `research` reviewers (multi-unit tasks) | Verifies cross-unit manifests, checklists, and boundaries. Single-unit tasks skip this when step 4 already covered the scope. |

Delegated writers below the frontier tier get four mechanical hand-back triggers: needing edits or public signature changes outside owned paths, hitting two consecutive non-zero exits on the same check, needing to weaken or skip an unauthorized test assertion, or encountering an unspecified contract branch. For model tiers, representative workflows, and the triggers in full, read [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/).

## Scope discipline: reference skills and review rubric

Agent-driven implementation and review runs often fail in predictable ways: expanding past the asked-for scope, adding speculative wrappers or config flags, duplicating existing helpers, and inflating line counts during follow-up fixes. `/orchestrate` prevents those failure modes by pairing its six-step loop with four bundled files under `skills/orchestrate/references/`:

| File | Role in `/orchestrate` |
| :--- | :--- |
| `references/starter-prompt.md` (`/starter-prompt`) | Adapted from the OpenAI Cookbook's [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide). Sets startup inspection, Git safety, end-to-end verification, and preserving existing user edits. |
| `references/nonhuman.md` (`/nonhuman`) | Keeps intra-session execution tight: batched calls, terse ephemeral output, reusing existing helpers before writing new code, and preserving trust-boundary guards. |
| `references/ponytail.md` (`/ponytail`) | Constrains diffs to the smallest complete fix, using existing codebase helpers, standard library calls, or installed dependencies instead of new abstractions or unrequested options. |
| `references/review-rubric.md` | Standardizes read-only review reports with impact levels (`Blocker`, `High`, `Medium`, `Low`), authority tags (`Spec`, `Security`, `Hardening`, `Hygiene`), exact `file:line` citations, assertion-integrity checks, and per-finding `Est. LOC` totals. |

`/orchestrate` uses your installed copies of `/starter-prompt`, `/nonhuman`, and `/ponytail` when present and falls back to the bundled copies automatically. The coordinator defers reading `references/review-rubric.md` until spawning a rubric-governed read-only subagent, then compares Step 5's non-test remediation diff delta against the sum of accepted `Est. LOC` estimates to catch runaway edits early.

### Compared with built-in `Orchestrator`

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) covers two built-in options: native `Orchestrator`, a planner/executor loop inside one chat, and custom multi-model pipelines in the Antigravity SDK. `/orchestrate` fills the interactive middle ground without SDK boilerplate.

- It keeps coupled edits in one warm coordinator session. The benchmark telemetry logged repeated prompt-cache resets from planner/executor swaps in built-in `Orchestrator` runs.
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

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) ([docs](https://paragon-ux.github.io/Agy-Squad/)) adds `/swarm` and `invoke_subagent` orchestration (parallel, asynchronous boards and read-only cohorts) with bounded squads, review skills, and SHA-256 audited reports.
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver) ([docs](https://paragon-ux.github.io/Agy-Context-Saver/)) adds Core ACS and ACS-Transcript for doom-loop guards, bounded reads, trimmed command output, and cross-session transcript recall.

## License

MIT License. Copyright (c) 2026 paragon-ux.

[^iter2]: The pre-freeze Iteration 2 raw scorecard recorded `7 / 13` before two overly literal probe predicates were fixed (verified `9 / 13` against the repository code; `8.75 / 13` verified vs. `8.25 / 13` raw four-run average). See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).
