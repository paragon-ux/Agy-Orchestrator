# Architecture Decision Records

Concise record of durable design decisions for `Agy-Orchestrator`. This file tracks accepted decisions and invariants across releases; it is separate from untracked working notes such as `docs/plans/` or `docs/reviews/`.

For system design details, see [docs/architecture.md](docs/architecture.md) (the single architecture source; this repository does not keep a competing root `ARCHITECTURE.md`).

## ADR-001: Pure-skill plugin footprint

- **Date:** 2026-12-20
- **Status:** Accepted
- **Context:** Antigravity plugins can bundle hooks, MCP servers, or background daemons, each adding runtime overhead, upgrade surface, and failure modes.
- **Decision:** Ship `Agy-Orchestrator` with zero runtime npm dependencies, no background daemons, no hooks, and no MCP servers. Keep idle YAML frontmatter compact (`590` bytes, `70` words) and keep the `skills/orchestrate/SKILL.md` Markdown body below Antigravity's `24,000`-byte preloaded limit (`22,122` bytes at `v1.0.0`).
- **Consequences:** Antigravity discovers the plugin automatically without editing `config.json`, and prompt overhead stays minimal when `/orchestrate` is not invoked. Runtime enforcement relies on host boundaries and explicit brief rules rather than custom hooks.

## ADR-002: SHA-256-locked skill files

- **Date:** 2026-12-20
- **Status:** Accepted
- **Context:** Benchmark runs evaluate exact instructions in `skills/orchestrate/SKILL.md` and `skills/orchestrate/references/review-rubric.md`. Unreviewed edits during docs, packaging, or installer work can silently alter benchmarked behavior.
- **Decision:** Pin both files to exact SHA-256 digests in [scripts/release-preflight.mjs](scripts/release-preflight.mjs) and [tests/test-skill-conformance.mjs](tests/test-skill-conformance.mjs).
- **Consequences:** Documentation and packaging PRs cannot change skill behavior by accident. Intentional skill updates must update both digests explicitly in the same reviewed change and note benchmark applicability in [docs/benchmarks.md](docs/benchmarks.md).

## ADR-003: Single owner for coupled packages and shared state

- **Date:** 2026-12-20
- **Status:** Accepted
- **Context:** Splitting interdependent packages across parallel writers creates integration mismatches, forces tests to be disabled mid-run, and raises total rework.
- **Decision:** Treat separate directories or packages in a monorepo as coupled (single-authored in one session) whenever one consumes or documents another's unfinished interface, shares non-isolated test state (fixed ports, databases, or temp paths), or cannot pass its own tests before a sibling lands. Allow parallel `TypeName: "self"` writers only for genuinely independent units with baseline state already visible in `Workspace: "branch"` or `"share"` (without unrequested mid-task `git commit`s to satisfy `"branch"`).
- **Consequences:** Fewer cross-writer regressions and lower coordination cost on compact changes (details in [docs/architecture.md](docs/architecture.md)), at the tradeoff of less write parallelism on tightly coupled monorepos.

## ADR-004: Effect-based `TypeName: "research"` shell guardrails

- **Date:** 2026-12-20
- **Status:** Accepted
- **Context:** Some Antigravity `research` subagent profiles omit file-search tools while exposing `run_command` in `Workspace: "inherit"`. Assuming `research` has no shell tool hides collision risks, while banning all shell commands removes fast read-only `rg`, `find`, `ls`, and `git diff` inspection.
- **Decision:** Enforce an effect-based boundary in every `research` brief: forbid file edits, state mutations, cache writes, locks, builds, formatters, package installs, and workspace test runners; permit `read_file`, read-only search/list (`rg`, `find`, `ls`), read-only VCS queries (`git -C <workspace> diff`, `status`, `log`), and stateless stdout probes (`node -e`, `python3 -c`).
- **Consequences:** Reviewers verify runtime behavior safely without colliding in `Workspace: "inherit"` or writing temporary diff files. The coordinator verifies working-tree cleanliness when the reviewer returns.

## ADR-005: Public framing, terminology, and authoritative-source rules

- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** Earlier landing-page drafts swung between leading with internal mechanics and narrowing `/orchestrate` down to a single review-and-fix workflow, while mixing claims across multiple files.
- **Decision:**
  - Separate `Agy-Orchestrator` (the plugin container) from `/orchestrate` (the skill it ships today) in public openings and manifests.
  - Lead `docs/index.md` with the direct competitive comparison against Google's official Antigravity `Orchestrator` mode and Antigravity SDK announcement, backed by a turn-by-turn proportional subagent spawn trace (`0` -> `1` -> `1` -> `1` or `2`) and honest wall-clock and scope tradeoffs. Keep `README.md` Quickstart-first so adopters see install and undo steps on screen one, followed by the six-step loop (`## How /orchestrate works`), the built-in `Orchestrator` comparison SVG, and benchmark results.
  - Keep the linear gated six-step loop table visible on landing pages to distinguish `/orchestrate` from asynchronous `/swarm` boards, expanding technical terms on first use (such as worktrees, `Spec` vs. `Hardening`, and `Est. LOC`) instead of compressing them into shorthand; keep deep configuration tables, representative workflow catalogs, and guard details in [docs/workflow.md](docs/workflow.md) and [docs/architecture.md](docs/architecture.md).
  - Align diagrams, emblem geometry, and Zensical surfaces with the shared `Agy-*` family visual system (GitHub-native `#ffffff`/`#0d1117` surfaces, `rx="12"`/`rx="10"`/`rx="6"` card grammar, and Emerald Green verification highlights) while distinguishing `Agy-Orchestrator` with a Deep Teal / Cyan-Blue accent and its own octagon gate crest.
  - Maintain one owner per claim type (mapped in [CONTRIBUTING.md](CONTRIBUTING.md)); reuse [docs/architecture.md](docs/architecture.md) instead of creating a root `ARCHITECTURE.md`.
- **Consequences:** Readers understand both breadth and measured tradeoffs quickly, and contributors know which file to edit when facts change. `tests/test-public-copy-hygiene.mjs` checks this file alongside other public docs.
