# Agy-Orchestrator

[![npm version](https://img.shields.io/npm/v/agy-orchestrator.svg)](https://www.npmjs.com/package/agy-orchestrator)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-Zensical-purple.svg)](https://paragon-ux.github.io/Agy-Orchestrator/)
[![CI](https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml/badge.svg)](https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml)

`Agy-Orchestrator` gives Google Antigravity (`agy` CLI and Desktop IDE) a disciplined `/orchestrate` workflow for multi-step coding, bug root-causing, mid-flight requirement pivots, live browser verification, and security review gates on Linux, macOS, and Windows (Node.js 22 or newer, zero external npm dependencies).

It ships as a pure-skill Antigravity plugin with zero background daemons, zero lifecycle hooks, zero MCP servers, and roughly 70 tokens of idle skill frontmatter.

- Keeps coupled packages, in-flight schema contracts, and shared test state single-authored in the primary session while isolating genuinely disjoint parallel writers in `branch` or `share` worktrees with four mechanical hand-back triggers.
- Delegates post-implementation security, contract parity, assertion-integrity, and deduplication checks to non-editing `research` subagents sized to the inspected diff, avoiding both single-pass author blind spots and intra-session prompt-cache swaps.

## Quickstart

You need Node.js 22 or newer and Google Antigravity Desktop IDE or CLI (`agy`).

```bash
# Install the Agy-Orchestrator plugin and CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Antigravity discovers newly installed pure-skill plugins automatically without editing `config.json`. Invoke `/orchestrate` directly in chat:

```text
# 1. Build a multi-package feature with single-author seam safety and a cold-context audit gate
/orchestrate Add dry-run batch replay across ingest-api and dashboard-ui and update docs/api.md

# 2. Reproduce and fix an intermittent bug without loosening existing assertions
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic

# 3. Run a scoped release-readiness security and contract parity audit
/orchestrate Audit core-schema, ingest-api, and dashboard-ui for security boundary bypasses and digest drift
```

For `PATH` setup, local git checkouts, archiving a pre-existing loose `~/.gemini/config/skills/orchestrate` copy (`--retire-loose-skill`), and clean uninstallation, see the [Installation and setup guide](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

## Why `/orchestrate` beats built-in `Orchestrator` mode

Google Antigravity's built-in `Orchestrator` model pairs a frontier planner (`Neon` or `Carbon`) with a fast executor (`Helium` or `Hydrogen`) inside one conversation via internal `exit_plan_mode` and `enter_plan_mode` handoffs. On multi-step tasks, swapping models inside one growing transcript repeatedly resets prompt caches, hands execution off one way without a post-edit frontier diff audit, and wakes the fast executor first when child subagents return.

Running `/orchestrate` from a standalone frontier coordinator (`Gemini Neon` or `Gemini Carbon`, with explicit `enter_plan_mode` guards when run under native `Orchestrator`) keeps the parent prompt cache warm while delegating bounded read-only mappers, `flash` browser verifiers, and cold-context Audit Gate reviewers into clean subagent contexts:

![Built-in Native Orchestrator Mode vs. Antigravity with Agy-Orchestrator](docs/assets/native-vs-orchestrator.svg)

## Measured performance

We evaluated four configurations on the same three-package Node.js webhook relay monorepo across four sequential turns: (1) an intermittent multi-tenant signature burst bug, (2) a cross-package replay API, CLI subcommand, and UI drawer with a 45-second mid-flight contract pivot, (3) live browser verification against a design mockup across a split WSL-Linux and Windows browser host, and (4) a release-readiness security, nested-payload digest parity, and helper-deduplication audit:

![Agy-Orchestrator v1.0 benchmark vs. Native Antigravity Orchestrator](docs/assets/orchestrator-benchmark.svg)

| Configuration | Functional & hygiene | Adversarial probes | Total `in + out` tokens | Parent input tokens | Sessions (`parent + child`) | Turn 3 browser time |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Native `Orchestrator` (`Neon` + `Helium`)** | `70 / 70` | `1 / 13` (`7.7%`) | `967,700` | `809,149` | `2` (`1 + 1`) | `226 s` |
| **Standalone `Gemini Neon (XHigh)`** | `70 / 70` | `3 / 13` (`23.1%`) | `486,598` | `283,708` | `2` (`1 + 1`) | `325 s` |
| **`Agy-Orchestrator` Iteration 1** | `70 / 70` | `10 / 13` (`76.9%`) | `1,133,662` | `350,586` | `9` (`1 + 8`) | `260 s` |
| **`Agy-Orchestrator` v1.0** | **`70 / 70`** | **`9 / 13` (`69.2%`)** | **`738,511`** | **`233,053`** | **`5` (`1 + 4`)** | **`199 s`** |

All four configurations passed the standard 70-point functional and repository hygiene suite, so the differences appeared under adversarial security and edge-case probes and in session-tree token cost:

- `Agy-Orchestrator` v1.0 passed **9 of 13** adversarial probes (versus **1 of 13** for Native `Orchestrator`) while spending **23.7% fewer total input + output tokens** (`738,511` vs. `967,700`) and **71.2% fewer parent input tokens** (`233,053` vs. `809,149`). Its cold-context security reviewer caught symlink overwrite escapes on CLI exports, valueless CLI flags exiting zero, storage corruption masked as HTTP `400`, non-exclusive temp-file rewrites, protocol-relative `/api//` proxy bypasses, and unguarded URL parsing crashes.
- Tightening the coupled-package Delegation Gate kept Turn 2 single-authored (`1` consolidated audit reviewer instead of `2` parallel writers + `2` auditors), fixing cross-writer UI state-reset and default envelope metadata bugs while cutting total `in + out` tokens by **34.9%** (`738,511` vs. `1,133,662`) and extra test churn by **32.8%** (`+607` vs. `+903` test lines).
- Compared with standalone `Gemini Neon (XHigh)` running without `/orchestrate`, `Agy-Orchestrator` v1.0 spent `1.52x` total `in + out` tokens (`738.5k` vs. `486.6k`) in exchange for **3x higher adversarial probe recall** (`9/13` vs. `3/13`) and **1.63x faster Turn 3 browser verification** (`199 s` vs. `325 s`, with zero host-path probes outside the workspace).

### Separated follow-up run (Iteration 2.5)

We also ran a separate check on the frozen `v1.0.0` skill with the context-saver plugin disabled on both sessions. Because Turn 3 on `Agy-Orchestrator v1.0 (2.5)` hit a Hub-window attachment error (`conversation is not open in any Hub window`), it is reported separately rather than merged into the matched chart above:

| Configuration | Functional & hygiene | Adversarial probes | Total `in + out` tokens | Parent input tokens | Sessions (`parent + child`) | Turn 3 browser time |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Native `Orchestrator` (`2.5`)** | `70 / 70` | `2 / 13` (`15.4%`) | `788,937` | `617,416` | `2` (`1 + 1`) | `302 s` |
| **`Agy-Orchestrator` v1.0 (`2.5`)\*** | **`70 / 70`** | **`9 / 13` (`69.2%`)** | `1,030,807` | **`502,944`** | `6` (`1 + 5`) | `115 s*` |

`Agy-Orchestrator v1.0 (2.5)` kept the `9 / 13` recall advantage and flipped all three checks targeted by the frozen `v1.0.0` rubric update (`validatesBeforeDeliver`, `bannerEmptyIsIdle`, `bannerLegacyIsIdle`), while Turn 4 spawned two extra `Gemini Helium (XHigh)` reviewers (`3` total across Step 4 and Step 6, `315.8k` child tokens), driving the higher total token count. `*` Turn 3 browser verification stopped early on the Hub-window error above; static UI edits still passed the holdout check.

### Replication run (Iteration 3)

A clean matched replication on fresh zero-preflight sessions (zero `Ctrl+R` reloads, zero Hub-window errors, Playwright browser mode on both sessions) confirmed the lower token footprint of compact-scope consolidation (`4` sessions total):

| Configuration | Functional & hygiene | Adversarial probes | Total `in + out` tokens | Parent input tokens | Sessions (`parent + child`) | Turn 3 browser time |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Native `Orchestrator` (`Iter 3`)** | `70 / 70` | `2 / 13` (`15.4%`) | `628,891` | `481,538` | `2` (`1 + 1`) | `148 s` |
| **`Agy-Orchestrator` v1.0 (`Iter 3`)** | **`70 / 70`** | **`7 / 13` (`53.8%`)** | **`550,981`** | **`192,226`** | **`4` (`1 + 3`)** | `174 s` |

Across all four runs, native/standalone baselines averaged `2.0 / 13` probes while `/orchestrate` averaged `8.75 / 13`. In Iteration 3, `Agy-Orchestrator` used `12.4%` fewer total tokens and `60.1%` fewer parent input tokens than `Native Orchestrator` while catching `3.5x` as many probes (`7/13` vs. `2/13`).

Results come from a single matched four-turn benchmark repository (`Neon XHigh` planner with `Helium XHigh` subagents and `flash` browser verification) and vary by codebase size, task shape, and model selection. Read the full methodology and probe breakdown in [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).

## How `/orchestrate` works

`/orchestrate` runs a six-step loop tailored to Antigravity's subagent runtime and Gemini 4 model tiers:

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | Optional `research` (`flash` / `flash_lite`) | Inventories large specs or reference repositories across independent areas before editing. |
| `2. Implement` | Primary author (or `self` per disjoint repo in `branch`/`share`) | Builds each cohesive unit end to end without unrequested hooks or options, capturing failing-before-fix output on bug fixes. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, focused tests, and the unit suite until green, confirming zero leftover debug output. |
| `4. Audit Gate` | `1 to N` `research` reviewers (`pro` / frontier + optional `flash`) | Consolidates compact scopes (`<= ~2,500` LOC across `<= ~15` files) to `1` security and parity reviewer; fans out specialists on larger scopes using read-only `git -C <workspace> diff` and `references/review-rubric.md`. |
| `5. Triage & fix` | Frontier planner (`enter_plan_mode` if under native `Orchestrator`) | Resolves `Spec` vs. `Hardening` conflicts, checks cross-fix interactions, bounds remediation diffs against `Est. LOC`, and keeps review verdicts out of tracked docs. |
| `6. Final sign-off` | `1 to N` `research` reviewers (multi-unit tasks) | Verifies deliverables, manifests, checklist items, and write boundaries before completion. |

## Documentation

Read the full guides at [paragon-ux.github.io/Agy-Orchestrator](https://paragon-ux.github.io/Agy-Orchestrator/):

- [Overview](https://paragon-ux.github.io/Agy-Orchestrator/)
- [Installation and setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/)
- [Workflow and model matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/)
- [Architecture and runtime guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/)
- [Benchmarks vs. native Antigravity](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)
- [CLI and plugin reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/)
- [Publishing and verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/)

## License

MIT License. Copyright (c) 2026 paragon-ux.
