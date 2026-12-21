# Architecture & Runtime Guards

`Agy-Orchestrator` aligns orchestration rules directly with Google Antigravity's subagent tools, prompt-caching behavior, worktree modes, and browser sandbox boundaries.

![Agy-Orchestrator subagent execution topology](assets/architecture-overview.svg)

---

## Proportional sizing and the Delegation Gate

Over-spawning subagents on small or coupled tasks multiplies cold-context file reads and introduces cross-writer integration bugs. `/orchestrate` gates every subagent launch behind proportional sizing and three mandatory checks.

### Proportional sizing tiers

- **Small / single-module change (`0-1` subagents)**: Implement directly in the primary session; add one read-only review pass only when the change touches high-risk security, concurrency, or data-integrity paths.
- **Medium / single-crate or multi-file change (`1` author + `1-3` read-only angles)**: Keep implementation single-authored in the primary session and size read-only mapping and Audit Gate reviewers to the inspected scope.
- **Large / multi-repo, full port, or broad audit**: Parallelize writers only across disjoint repositories or packages with locked interfaces (keeping implementation single-authored below roughly 300 to 400 expected changed lines across packages), and fan out read-only reviewers by subsystem or domain angle.

### Three-check Delegation Gate

All three checks must hold before calling `invoke_subagent`; if any check fails, the primary agent executes the work directly:

1. **Disjoint surface**: The subagent shares no mutable files, shared helpers, or in-flight interfaces with the primary agent or any sibling subagent. Separate packages in a monorepo count as **coupled (single-author)** whenever one consumes or documents another's unfinished interface, shares non-isolated test state (fixed ports, databases, or temp paths), or cannot pass its own tests before a sibling lands.
2. **Self-contained brief**: The task can be specified with verified existing file paths and 5 to 15 verbatim active requirement lines without re-explaining the coordinator's full conversation history.
3. **Net leverage**: Cold-context inspection or true concurrency saves more tokens and rework than spawning, briefing, supervising, and integrating a child session.

---

## Native `Orchestrator` cache swaps and `enter_plan_mode` guard

In Antigravity's built-in `Orchestrator` mode (`Orchestrator (Neon)` and `Orchestrator (Carbon)`), the planner model (`Neon` or `Carbon`) runs in Plan Mode (where edit tools are disabled) and hands an internal `<plan>` block to the fast execution model (`Helium` or `Hydrogen`) via `exit_plan_mode`.

Our four-turn telemetry audit identified three runtime behaviors that `/orchestrate` explicitly addresses:

1. **Prompt-cache resets on model swaps**: Alternating between `Neon` and `Helium` inside one long session repeatedly drops prompt cache reads to zero on swap turns (`809,149` parent input tokens in Native `Orchestrator` vs. `233,053` in standalone `Neon` running `/orchestrate`).
2. **One-way plan handoffs**: After `exit_plan_mode`, the fast executor edits files, runs tests, and commits without an automatic frontier diff audit unless an error forces `enter_plan_mode`.
3. **Fast-executor wakeups on `<SYSTEM_MESSAGE>` returns**: When a child subagent completes or hands back via `send_message`, Antigravity delivers `<SYSTEM_MESSAGE>` with Plan Mode **off**, waking the fast executor rather than the frontier planner.

When `/orchestrate` runs inside a native `Orchestrator` primary session (`enter_plan_mode` exposed on wakeup), it combines **Pure Yield (`0` tool calls)** on partial-wave returns with an immediate **`enter_plan_mode(reason=...)`** call once the full Audit Gate wave lands (or immediately on a writer `HAND-BACK` or mid-flight user pivot). That ensures the frontier planner owns seam arbitration and Step 5 triage without thrashing caches mid-wave.

---

## Runtime containment boundaries

### 1. Effect-based `TypeName: "research"` shell guardrails

Antigravity's `TypeName: "research"` subagent role omits `grep_search`, `find_by_name`, and `list_dir` in some profiles while exposing `read_file` and `run_command` in `Workspace: "inherit"`. Rather than assuming `research` has no shell tool (or banning `rg`, `find`, `ls`, and `git diff`), `/orchestrate` enforces an effect-based boundary in every `research` brief:

- **Forbidden**: File edits, state-mutating commands, artifact or cache writes, lock-taking commands, builds, formatters, package installs, and workspace test runners.
- **Permitted**: `read_file`, read-only search and directory listing (`rg`, `find`, `ls`), read-only VCS queries (`git -C <workspace> diff <base-or-HEAD> -- <angle-paths>`, `git status`, `git log`), and stateless in-memory stdout probes (`node -e`, `python3 -c`) that touch zero files.
- **Post-return check**: The coordinator confirms working-tree cleanliness upon return.

### 2. Baseline-visible `Workspace: "branch"` and `"share"` isolation

When two or more `TypeName: "self"` writers or test suites genuinely qualify to run in parallel across disjoint packages or repositories:

- Each writer runs in `Workspace: "branch"` or `"share"` so concurrent builds and test suites never collide in `Workspace: "inherit"`.
- Because `Workspace: "branch"` forks from `HEAD` and misses uncommitted parent seam edits, `/orchestrate` forbids making unrequested mid-task `git commit`s just to satisfy `"branch"`. The coordinator verifies baseline visibility in `"share"` first or keeps the coupled change single-authored.
- Writers stay idle until verified diffs are integrated from their reported `Workspace` root path into the primary workspace, because calling `manage_subagents(Action="kill")` permanently deletes `branch` and `share` worktrees.

### 3. Split-host `TypeName: "browser"` staging and pre-authorized fallback

Live web UI and DOM verification runs on `TypeName: "browser"` (`Model: "flash"` by default):

- Reference mockups and images are staged under `<Artifact Directory Path>/browser_sandbox/references/<filename>`, passing the resolved parent path verbatim so the child never substitutes its own session UUID (or inlining small non-secret text/JSON fixtures when strict cross-session artifact isolation is active).
- Upload fixtures are staged under `<Artifact Directory Path>/browser_sandbox/uploads/<filename>` (passing bare `<filename>`, re-staging per turn since `uploads/` clears on turn exit).
- On split-host environments (such as a WSL2 Linux workspace paired with a Windows desktop browser host, or remote SSH/container setups) where the browser host cannot resolve the Linux `uploads/` directory, `/orchestrate` forbids probing host paths outside the workspace and pre-authorizes same-turn fallback to Playwright's in-memory `locator.setInputFiles({ name, mimeType, buffer })` for small non-secret text or JSON fixtures (asking the user directly for binary, large, or sensitive uploads).
- Every browser report is cross-checked against host-emitted `BROWSER_HOST_FACTS` (`visited_origins`, `blocked_origins`, `latest_screenshot`) before sign-off.
