# Agy-Orchestrator

`Agy-Orchestrator` (`v1.0.0`) provides disciplined, model-aware subagent orchestration for Google Antigravity (`agy` CLI and Desktop IDE) on Linux, macOS, and Windows (Node.js 22 or newer, zero external npm dependencies).

It installs as a pure-skill Antigravity plugin (`skills/orchestrate/SKILL.md` and `skills/orchestrate/references/review-rubric.md`), adding zero background processes, zero lifecycle hooks, zero MCP servers, and roughly 70 tokens of idle frontmatter overhead.

- Keeps coupled modules, shared in-flight schema contracts, and non-isolated test state single-authored in the primary session while isolating disjoint parallel writers in `branch` or `share` worktrees with four mechanical hand-back triggers.
- Routes post-implementation security, contract parity, assertion-integrity, and deduplication reviews to non-editing `research` subagents sized to the inspected diff, catching **9 of 13** adversarial security and parity probes in a matched four-turn monorepo benchmark (versus **1 of 13** for built-in Native `Orchestrator` mode) while spending **23.7% fewer input + output tokens** (`738.5k` vs. `967.7k`).

![Agy-Orchestrator subagent execution topology](assets/architecture-overview.svg)

## Start here

**Orchestration guides**

- **[Workflow and model matrix](workflow.md):** Six-step repeatable loop, Gemini 4 model handshake and tier routing, mechanical writer hand-backs, and Audit Gate rubric severity and authority rules.
- **[Architecture and guards](architecture.md):** Proportional sizing, the three-check Delegation Gate, native `Orchestrator` `enter_plan_mode` cache and wakeup mechanics, `research` shell boundaries, and split-host `browser` staging.
- **[Benchmarks vs. native Antigravity](benchmarks.md):** Full four-turn matched benchmark comparing Native `Orchestrator`, Standalone `Gemini Neon (XHigh)`, Iteration 1 `/orchestrate`, and `Agy-Orchestrator` v1.0 across 13 adversarial probes and session-tree token metrics.
- **[CLI and plugin reference](tools.md):** Flags, exit codes, and JSON output for `agy-orchestrator` (`setup`, `status`, `uninstall`, `skill-path`) and `plugin.json` manifest details.

**Setup and project**

- **[Installation and setup](installation.md):** Prerequisites, `npx` and local git checkout setup, `PATH` configuration, loose-skill shadow archival, status checks, and clean uninstallation.
- **[Publishing and verification](publishing.md):** Packaging whitelist, `release-preflight.mjs`, the six-suite automated test matrix, and OIDC release workflow.

## Benchmark summary

In a matched four-turn webhook relay monorepo evaluation (`Gemini Neon (XHigh)` planner with `Gemini Helium (XHigh)` subagents and `flash` browser verification), all four tested configurations scored `70 / 70` on standard functional and repository hygiene checks, while diverging sharply on adversarial edge-case probes and token cost (see [Benchmarks vs. native Antigravity](benchmarks.md)):

![Agy-Orchestrator v1.0 benchmark vs. Native Antigravity Orchestrator](assets/orchestrator-benchmark.svg)

## Built-in Native `Orchestrator` vs. `/orchestrate`

Antigravity's built-in `Orchestrator` mode alternates between a frontier planner and a fast executor inside one growing transcript, resetting prompt caches on model swaps and handing off implementation one way via `exit_plan_mode` without an automatic post-edit frontier diff audit. `/orchestrate` keeps coupled edits in one warm parent cache and delegates cold-context verification to bounded subagents (see [Architecture and guards](architecture.md)):

![Built-in Native Orchestrator Mode vs. Antigravity with Agy-Orchestrator](assets/native-vs-orchestrator.svg)

## Quickstart

=== "NPX"
    ```bash
    npx --package=agy-orchestrator agy-orchestrator setup
    ```

=== "Local checkout"
    ```bash
    npm run setup
    ```

=== "Check status"
    ```bash
    agy-orchestrator status
    # Or without editing PATH:
    npx --package=agy-orchestrator agy-orchestrator status
    ```
