# Agy-Orchestrator

[![npm version](https://img.shields.io/npm/v/agy-orchestrator.svg?style=flat-square&color=14532d)](https://www.npmjs.com/package/agy-orchestrator)
[![License: MIT](https://img.shields.io/badge/License-MIT-44403c?style=flat-square)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-Zensical-9a3412?style=flat-square)](https://paragon-ux.github.io/Agy-Orchestrator/)
[![CI](https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml/badge.svg)](https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml)

`Agy-Orchestrator` adds a disciplined `/orchestrate` workflow to Google Antigravity (`agy` CLI and Desktop IDE). It supports Linux, macOS, and Windows on Node.js 22 or newer with no runtime npm dependencies.

The package ships as a pure-skill plugin with no background daemons, hooks, or MCP servers. Its idle skill frontmatter is `590` bytes (`70` words, roughly `100` to `150` tokens).

- Keeps coupled packages, in-flight schemas, and shared test state single-authored in the primary session. Genuinely disjoint parallel writers run in isolated `branch` or `share` worktrees with four mechanical hand-back triggers.
- Sends post-implementation security, contract parity, assertion integrity, and deduplication checks to non-editing `research` subagents sized to the diff. This avoids both single-pass author blind spots and repeated prompt-cache resets.

## Install and invoke `/orchestrate`

You need Node.js 22 or newer and Google Antigravity Desktop IDE or CLI (`agy`).

```bash
# Install the plugin and managed CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Antigravity discovers newly installed pure-skill plugins automatically without editing `config.json`. Invoke `/orchestrate` in chat:

```text
# 1. Multi-package feature with single-author seam safety and a cold-context audit gate
/orchestrate Add dry-run batch replay across ingest-api and dashboard-ui and update docs/api.md

# 2. Intermittent bug fix without loosening existing assertions
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic

# 3. Scoped release-readiness security and contract parity audit
/orchestrate Audit core-schema, ingest-api, and dashboard-ui for security boundary bypasses and digest drift
```

For `PATH` setup, local git checkouts, archiving a loose `~/.gemini/config/skills/orchestrate` copy (`--retire-loose-skill`), and clean uninstallation, read [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

## The six-step loop

`/orchestrate` runs six stages tailored to Antigravity's subagent runtime and Gemini 4 model tiers:

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | Optional `research` (`flash` / `flash_lite`) | Inventories large specs or reference repositories across independent areas before editing. |
| `2. Implement` | Primary author (or `self` per disjoint repo in `branch`/`share`) | Builds each cohesive unit end to end without unrequested options or hooks, capturing failing-before-fix output on bug fixes. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, focused tests, and the unit test suite until green, confirming no leftover debug output. |
| `4. Audit Gate` | `1 to N` `research` reviewers (`pro` / frontier + optional `flash`) | Consolidates compact scopes (`<= ~2,500` LOC across `<= ~15` files) to `1` security and parity reviewer. Fans out specialists on larger scopes using read-only `git -C <workspace> diff` and `references/review-rubric.md`. |
| `5. Triage & fix` | Frontier planner (`enter_plan_mode` if under native `Orchestrator`) | Resolves `Spec` vs. `Hardening` conflicts, checks cross-fix interactions, bounds remediation diffs against `Est. LOC`, and keeps review verdicts out of tracked docs. |
| `6. Final sign-off` | `1 to N` `research` reviewers (multi-unit tasks) | Verifies deliverables, manifests, checklist items, and write boundaries before completion. |

## Built-in `Orchestrator` mode vs. `/orchestrate`

Google Antigravity's built-in `Orchestrator` model pairs a frontier planner (`Neon` or `Carbon`) with a fast executor (`Helium` or `Hydrogen`) inside one transcript through `exit_plan_mode` and `enter_plan_mode` handoffs. Across multi-step tasks, swapping models resets prompt caches, hands execution off one way without a post-edit frontier diff review, and wakes the fast executor first when child subagents finish.

Running `/orchestrate` from a standalone frontier coordinator (`Gemini Neon` or `Gemini Carbon`, with `enter_plan_mode` guards under native `Orchestrator`) keeps the parent prompt cache warm. It delegates mapping, `flash` browser verification, and cold-context Audit Gate reviews into clean child contexts:

![Built-in Native Orchestrator Mode vs. Antigravity with Agy-Orchestrator](docs/assets/native-vs-orchestrator.svg)

## Benchmark results

We ran four evaluation pairs on the same three-package Node.js webhook relay monorepo across four sequential turns: an intermittent signature burst bug, a cross-package replay API and CLI with a 45-second mid-flight contract pivot, live browser verification against a design mockup on a split WSL-Linux and Windows host, and a release-readiness security, nested digest parity, and deduplication audit.

![Adversarial recall vs. total tokens across four matched runs](docs/assets/orchestrator-benchmark.svg)

All eight runs passed the 70-point external functional and repository hygiene suite. Differences emerged on 13 adversarial security and edge-case probes and in session-tree token cost (parent plus child sessions):

| Run & configuration | Probes (`/ 13`) | Total `in + out` tokens | Parent input tokens | Sessions (`parent + child`) | Total time (T3 browser) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Baseline: Standalone `Neon (XHigh)` | `3 / 13` | **`486,598`** | `283,708` | `2` (`1 + 1`) | `897 s` (`325 s`) |
| Baseline: Native `Orchestrator` | `1 / 13` | `967,700` | `809,149` | `2` (`1 + 1`) | **`665 s`** (`226 s`) |
| Baseline: Iteration 1 `/orchestrate` | **`10 / 13`** | `1,133,662` | `350,586` | `9` (`1 + 8`) | `1,171 s` (`260 s`) |
| Baseline: Iteration 2 (pre-freeze) `/orchestrate`[^iter2] | `9 / 13` | `738,511` | **`233,053`** | `5` (`1 + 4`) | `1,072 s` (`199 s`) |
| Follow-up 2.5: Native `Orchestrator` | `2 / 13` | **`788,937`** | `617,416` | `2` (`1 + 1`) | **`706 s`** (`302 s`) |
| Follow-up 2.5: `v1.0.0` `/orchestrate` | **`9 / 13`** | `1,030,807` | **`502,944`** | `6` (`1 + 5`) | `1,020 s` (`115 s`[^iter25]) |
| Replication 3: Native `Orchestrator` | `2 / 13` | `628,891` | `481,538` | `2` (`1 + 1`) | **`450 s`** (`148 s`) |
| Replication 3: `v1.0.0` `/orchestrate` | **`7 / 13`** | **`550,981`** | **`192,226`** | `4` (`1 + 3`) | `975 s` (`174 s`) |

- Across all four runs, baselines averaged `2.0 / 13` adversarial probes (`3`, `1`, `2`, `2`), while `/orchestrate` averaged `8.75 / 13` (`10`, `9`, `9`, `7`).
- Against native `Orchestrator` in the two completed matched pairs, `/orchestrate` spent `23.7%` fewer total tokens (`738,511` vs. `967,700`) and `71.2%` fewer parent input tokens in Iteration 2, and `12.4%` fewer total tokens (`550,981` vs. `628,891`) and `60.1%` fewer parent input tokens in Replication 3.
- Follow-up 2.5 ran with `Agy-Context-Saver` disabled on both sessions (Iterations 1, 2, and 3 ran with it enabled), and `v1.0.0` closed the three boundary checks added to the finalized rubric: validating envelopes before side-effect delivery and returning idle state on empty or legacy banner payloads. Turn 4 spawned `3` `Gemini Helium (XHigh)` reviewers (`315.8k` combined child tokens), raising total tokens to `1,030,807`.
- Compared with standalone `Gemini Neon (XHigh)`, Replication 3 `/orchestrate` used `1.13x` total tokens (`551.0k` vs. `486.6k`) and Iteration 2 used `1.52x` (`738.5k` vs. `486.6k`) while catching `2.3x` to `3x` as many probes.

Results come from a single four-turn benchmark repository (`Neon XHigh` planner, `Helium XHigh` subagents, and `flash` browser verification) and vary by codebase size, task shape, and model choice. Read the full methodology and unified 13-probe matrix in [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/).

## Guides

Read the full documentation at [paragon-ux.github.io/Agy-Orchestrator](https://paragon-ux.github.io/Agy-Orchestrator/):

- [Overview](https://paragon-ux.github.io/Agy-Orchestrator/)
- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/)
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/)
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/)
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/)
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/)

## License

MIT License. Copyright (c) 2026 paragon-ux.

[^iter2]: Produced before the final `v1.0.0` skill and rubric update. The archived raw scorecard recorded `7 / 13` prior to fixing two overly literal grader checks (verified `9 / 13` against the repository code; see [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)).
[^iter25]: Turn 3 browser verification stopped early at `115 s` with `conversation is not open in any Hub window`; static UI edits still satisfied the external functional check.
