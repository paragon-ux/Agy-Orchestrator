<p align="center">
  <img src="https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/assets/logo.svg" width="140" alt="Agy-Orchestrator octagonal gate crest enclosing a coordinator node and three subagent lanes">
</p>

<h1 align="center">Agy-Orchestrator</h1>

<p align="center"><strong>Keep coupled edits in one session. Delegate when work splits.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/agy-orchestrator"><img src="https://img.shields.io/npm/v/agy-orchestrator.svg" alt="npm version"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/"><img src="https://img.shields.io/badge/docs-Zensical-0e7490.svg" alt="Docs"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml"><img src="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml/badge.svg" alt="CI"></a>
</p>

Agy-Orchestrator adds `/orchestrate` to Google Antigravity (`agy` CLI and Desktop IDE on Linux, macOS, and Windows; Node.js 22+, zero runtime npm dependencies, zero SDK pipeline code). Instead of fanning out agents on routine edits or resetting prompt caches across mid-chat planner/executor swaps, it keeps connected edits inside one coordinator session, assigns Antigravity's native `research`, `self`, and `browser` subagents only at explicit gates, and ends larger changes with independent read-only review even when tests already pass.

## Quickstart

```bash
# Install the plugin and managed CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Reload Antigravity Desktop IDE or open a new `agy` session, then invoke `/orchestrate` in chat:

```text
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic
```

Setup links or copies the plugin into `~/.gemini/config/plugins/agy-orchestrator` and installs a CLI shim in `~/.gemini/antigravity/bin`. It never writes `config.json`, `hooks.json`, or `mcp_config.json`, and adds no background daemons, hooks, or MCP servers. For `PATH` setup, local Git checkouts, and retiring an earlier loose copy (`--retire-loose-skill`), read [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

### To undo it

```bash
npx --package=agy-orchestrator agy-orchestrator uninstall
```

## What you type & what your agent sees

**What you type:** Run `/orchestrate <task>`. Before spawning subagents, `/orchestrate` asks one concise question if your subagent model preference is unspecified (`inherit`, per-angle tiering, or explicit named models). If you leave it unspecified or run unattended, subagents inherit your active model (`browser` defaults to `flash`).

**What your agent sees:** About `590` bytes of idle skill frontmatter until invoked. When active, `/orchestrate` routes mapping and mechanical checks to faster tiers (`flash_lite`/`flash`) and parity, security, and sign-off to stronger tiers (`pro` or standalone frontier) when tiered routing is approved, without swapping the coordinator's model mid-chat. To curb scope expansion and line-count drift, it bundles four reference files under `skills/orchestrate/references/` (preferring your installed copy when present):

- `starter-prompt.md` (adapted from the OpenAI Cookbook's [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)): startup inspection, Git safety, and end-to-end verification.
- `nonhuman.md` and `ponytail.md`: batched intra-session execution, minimal complete diffs, and reusing existing helpers over new abstractions.
- `review-rubric.md` (loaded lazily only when spawning read-only reviewers): structured findings (`Blocker`, `High`, `Medium`, `Low`; `Spec`, `Security`, `Hardening`, `Hygiene`), exact `file:line` citations, assertion-integrity checks, and Step 5 `Est. LOC` remediation bounds.

## How `/orchestrate` works

Unlike `/swarm`, which coordinates peers asynchronously across a shared message board, `/orchestrate` runs a linear six-step loop with one coordinator in charge:

```mermaid
flowchart LR
    S1["1. Map (optional)"] --> S2["2. Implement"]
    S2 --> S3["3. Verify locally"]
    S3 --> S4["4. Audit gate"]
    S4 --> S5["5. Triage and fix"]
    S5 --> S6["6. Final sign-off (multi-unit)"]
```

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | Optional read-only `research` (`flash` / `flash_lite`) | Scans large specs or reference repos in parallel before editing; small tasks skip this step. |
| `2. Implement` | Main session (or `self` writers in separate Git worktrees for disjoint units) | Builds each connected unit end to end; bug fixes capture failing output before editing. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, and tests until green; merges separate worktrees back before review. |
| `4. Audit gate` | Read-only `research` reviewers scaled to scope | Uses 1 reviewer on compact scopes (up to ~2,500 lines across 15 files) and fans out to specialists per subsystem on larger scopes. |
| `5. Triage & fix` | Main coordinator | Deduplicates findings, resolves spec vs. hardening conflicts, checks remediation diff size against `Est. LOC`, and reruns verification. |
| `6. Final sign-off` | Read-only `research` reviewers (multi-unit tasks) | Verifies cross-unit manifests, checklists, and boundaries; single-unit tasks skip when Step 4 covered the scope. |

Delegated writers below the frontier tier receive four mechanical hand-back triggers (edits or public signature changes outside owned paths, two consecutive non-zero exits on the same check, unauthorized test weakening, or unspecified contract branches). Full workflow and model matrix: [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/).

### Compared with built-in `Orchestrator`

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) introduced built-in `Orchestrator` (a planner/executor loop inside one chat) and custom Antigravity SDK pipelines. `/orchestrate` sits in between: it keeps coupled edits in one warm coordinator session (avoiding the repeated prompt-cache resets logged during planner/executor swaps) and runs independent read-only review even when unit tests pass.

![Built-in Orchestrator mode vs. Antigravity with Agy-Orchestrator](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/native-vs-orchestrator.svg)

| Task | Recommendation | Why |
| :--- | :--- | :--- |
| Multi-step feature, cross-layer bug fix, UI check, or security audit | Use `/orchestrate` | Independent read-only review catches defects unit tests miss while keeping coupled edits single-authored. |
| Speed-first work where passing unit tests is enough | Stay in built-in `Orchestrator` | Skips post-edit review and finished `1.6x` to `2.2x` faster in completed matched runs. |
| Single-file tweak, copy edit, quick lookup, or prototype | Skip `/orchestrate` | Review and coordination add wait time without enough risk to pay off. |

## Benchmarks vs. built-in `Orchestrator`

Across four matched four-turn runs (`8` runs total, all `70 / 70` functional tests passing) on a three-package Node.js webhook relay benchmark, `/orchestrate` caught **`8.75` vs. `2.0 / 13`** adversarial security and edge-case probes on average[^iter2] (`3.5x` to `9x` against built-in `Orchestrator`) and used **`12.4%` to `23.7%` fewer total tokens** in both completed matched pairs (`60.1%` to `71.2%` fewer parent input tokens in those two pairs; `18.5%` to `71.2%` across all three built-in `Orchestrator` pairs), at `1.6x` to `2.2x` longer wall-clock time for review and remediation.

![Adversarial recall vs. total tokens across four matched runs](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/orchestrator-benchmark.svg)

| Turn & task shape | Built-in `Orchestrator` (Iter 3 / Iter 2) | `/orchestrate` `v1.0.0` (Iter 3) | `/orchestrate` pre-freeze (Iter 2) | Proportional decision |
| :--- | :--- | :--- | :--- | :--- |
| Turn 1: single-module regex bug fix | `0` subagents (`81 s` / `87 s`) | `0` subagents (`107 s`) | `0` subagents (`88 s`) | Keeps routine fixes in the main session. |
| Turn 2: coupled 3-package feature + `45 s` pivot | `0` subagents (`101 s` / `178 s`) | `1` `research` reviewer (`99.4k` tok) | `1` `research` reviewer (`91.2k` tok) | Keeps coupled edits single-authored; audits the pivot. |
| Turn 3: live UI check against PNG mockup | `1` `browser` (`flash`, `72.5k` / `68.3k` tok) | `1` `browser` (`flash`, `70.1k` tok) | `1` `browser` (`flash`, `78.8k` tok) | Isolates DOM and visual checks on `flash`. |
| Turn 4: full-repo security & parity audit (~1.6k LOC) | `0` subagents -> `2/13` / `1/13` probes | `1` `research` reviewer -> `7/13` (`12` fixes) | `2` `research` reviewers -> `9/13` | Scales reviewers to scope; skips Step 6 sign-off. |
| 4-turn total | `628.9k` / `967.7k` tok (`450 s` / `665 s`) | `551.0k` tok (`-12.4%`), `7/13` (`975 s`) | `738.5k` tok (`-23.7%`), `9/13` (`1,072 s`) | Higher recall and fewer tokens; longer wall clock. |

Scope caveats: these runs measure one four-turn Node.js workflow where independent review mattered most. Other shapes (large-repo mapping, multi-repo ports, long refactors) are not benchmarked yet; trimming reviewer count cuts tokens at the cost of probes caught (`3` to `6` probes stayed unfixed per run), and total tokens ran `1.13x` to `2.33x` a single standalone `Neon` run. Full scorecards and probe matrix: [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).

## Full Documentation

- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/): install, `PATH` setup, bundled dependencies, loose-skill archival, and uninstall.
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/): six-step loop, model routing, review rubric, and hand-back triggers.
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/): delegation gate, prompt-cache behavior, read-only shell bounds, and browser staging.
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/): matched runs, turn-by-turn tables, caveats, and audit fixes.
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/): subcommands, flags, exit codes, and `plugin.json` fields.
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/): packaging checks, preflight, test suites, and releases.

## Related projects

Standalone Antigravity plugins that work alone or together:

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) ([docs](https://paragon-ux.github.io/Agy-Squad/)) adds `/swarm` and `invoke_subagent` orchestration with bounded squads, review skills, and SHA-256 audited reports.
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver) ([docs](https://paragon-ux.github.io/Agy-Context-Saver/), [Core ACS](https://paragon-ux.github.io/Agy-Context-Saver/core-acs/), [ACS-Transcript](https://paragon-ux.github.io/Agy-Context-Saver/transcript/)) adds live-session context guards (RTK, bounded reads, polling backoff) and a high-speed local transcript engine.

## License

MIT License. Copyright (c) 2026 paragon-ux.

[^iter2]: The pre-freeze Iteration 2 raw scorecard recorded `7 / 13` before two overly literal probe predicates were fixed (verified `9 / 13` against the repository code; `8.75 / 13` verified vs. `8.25 / 13` raw four-run average). See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).
