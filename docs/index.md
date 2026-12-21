# Agy-Orchestrator

`Agy-Orchestrator` (`v1.0.0`) adds disciplined, model-aware subagent orchestration to Google Antigravity (`agy` CLI and Desktop IDE) on Linux, macOS, and Windows. It runs on Node.js 22 or newer with no runtime npm dependencies.

It installs as a pure-skill plugin (`skills/orchestrate/SKILL.md` and `skills/orchestrate/references/review-rubric.md`) with no background processes, hooks, or MCP servers. Idle skill frontmatter is `590` bytes (`70` words, roughly `100` to `150` tokens).

!!! note "Core design rule"
    Keep coupled modules, shared in-flight schemas, and non-isolated test state single-authored in the primary session. Delegate disjoint worktree writers and non-editing `research` Audit Gate reviewers only when surfaces are independent and cold-context review pays for its setup cost.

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
    ```

=== "Invoke `/orchestrate`"
    ```text
    /orchestrate Audit core-schema, ingest-api, and dashboard-ui for security boundary bypasses and digest drift
    ```

## Where to go next

| Goal | Guide |
| :--- | :--- |
| Install via `npx` or git checkout, configure `PATH`, archive a loose skill, or uninstall | [Installation & Setup](installation.md) |
| Run the six-step loop, pick Gemini 4 model tiers, and apply writer hand-back triggers | [Workflow & Model Matrix](workflow.md) |
| Understand Delegation Gate checks, cache swaps, shell boundaries, and split-host browser staging | [Architecture & Guards](architecture.md) |
| Inspect four-run webhook relay results, probe matrix, and replication caveats | [Benchmarks vs. Native](benchmarks.md) |
| Look up CLI subcommands, flags, exit codes, JSON output, and `plugin.json` fields | [CLI & Plugin Reference](tools.md) |
| Run the packaging check, preflight, six test suites, and tag release workflow | [Publishing & Verification](publishing.md) |

## Built-in Orchestrator mode vs. `/orchestrate`

Antigravity's built-in `Orchestrator` mode alternates between a frontier planner and a fast executor inside one transcript. Model swaps reset prompt caches, and `exit_plan_mode` hands implementation off one way without an automatic post-edit frontier diff audit. `/orchestrate` keeps coupled edits inside one warm parent cache and delegates cold-context checks to bounded subagents:

![Built-in Native Orchestrator Mode vs. Antigravity with Agy-Orchestrator](assets/native-vs-orchestrator.svg)

## Benchmark summary

Across four evaluation pairs on one three-package webhook relay monorepo (`Gemini Neon (XHigh)` planner, `Gemini Helium (XHigh)` subagents, and `flash` browser checks), all eight configurations scored `70 / 70` on external functional and hygiene checks. `/orchestrate` averaged **`8.75 / 13`** adversarial probes versus **`2.0 / 13`** for native/standalone baselines, using `12.4%` to `23.7%` fewer total tokens than native `Orchestrator` in completed matched runs (while Follow-up 2.5 ran `+30.7%` higher after an interrupted Turn 3 and three Turn 4 reviewers). Results come from a single benchmark repository and vary by task shape and model choice:

![Adversarial recall vs. total tokens across four matched runs](assets/orchestrator-benchmark.svg)
