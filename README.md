<p align="center">
  <img src="https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/assets/logo.svg" width="140" alt="Agy-Orchestrator octagonal gate crest enclosing a coordinator node and three subagent lanes">
</p>

<h1 align="center">Agy-Orchestrator</h1>

<p align="center"><strong>Keep coupled edits in one session. Delegate when work splits.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/agy-orchestrator"><img src="https://img.shields.io/npm/v/agy-orchestrator.svg" alt="npm version"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/"><img src="https://img.shields.io/badge/docs-Zensical-0e7490.svg" alt="Docs"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml"><img src="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/github-code-scanning/codeql"><img src="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/github-code-scanning/codeql/badge.svg" alt="CodeQL"></a>
</p>

**Agy-Orchestrator** adds `/orchestrate` to Google Antigravity with zero hooks, MCP servers, or SDK boilerplate. In early results across 4 matched pairs where all 70/70 standard checks passed, `/orchestrate` caught **8.75 vs. 2.0 / 13** adversarial security and edge-case probes on average. In both completed built-in `Orchestrator` pairs, it also used **12.4% to 23.7%** fewer combined non-cache input and output tokens. The tradeoff is higher output and cache reads, plus 1.6x to 2.2x longer runs for independent read-only review.

Connected edits stay inside one warm coordinator session instead of resetting prompt cache across mid-chat planner and executor swaps. Antigravity's native `research`, `self`, and `browser` subagents spin up only at explicit gates.

## Quickstart

Requires Node.js 22+ and Google Antigravity (`agy` CLI or Desktop IDE) on Linux, macOS, and Windows (zero runtime dependencies).

```bash
# Install the plugin and managed CLI shim
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

Reload Antigravity Desktop IDE or open a new `agy` session, then run `/orchestrate` in chat:

```text
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic
```

Setup links or copies the plugin into `~/.gemini/config/plugins/agy-orchestrator` and adds a CLI shim in `~/.gemini/antigravity/bin`. It never edits `config.json`, `hooks.json`, or `mcp_config.json`, and installs no hooks, MCP servers, or background daemons. See [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/) for `PATH` setup, local checkouts, and retiring an earlier loose skill (`--retire-loose-skill`).

### To undo it

```bash
npx --package=agy-orchestrator agy-orchestrator uninstall
```

Pause anytime by skipping `/orchestrate` (or run `agy plugin disable agy-orchestrator` to hide its idle frontmatter). Uninstalling removes only the plugin and CLI shim, leaves `config.json`, other plugins, and unmanaged binaries untouched, and clears on reload or in a new session.

## What you get

- Small fixes stay in your main chat with zero extra subagents. Reviewers and isolated workers spin up only when the task is large enough to benefit.
- Related changes across files or packages stay single-authored so parallel writers never collide on shared seams. Only independent packages or repositories run in separate Git worktrees.
- Larger diffs get independent read-only `research` review before wrap-up, scaled from one reviewer on compact scopes (up to roughly 2,500 lines across 15 files) to subsystem specialists on bigger changes.
- Live DOM and visual checks run in an isolated `browser` subagent (`flash` by default), keeping UI noise out of your main coding session.

## What you type

Run `/orchestrate <task>` directly in chat. Before spawning subagents, `/orchestrate` asks one short question if your subagent model preference is unset (`inherit`, per-role tiering, or named models).

Choose a standalone primary model (such as `Gemini Neon` or `Gemini Carbon`) in the model selector or `/model`. `/orchestrate` cannot switch your active primary model mid-chat, and leaving `inherit` active under built-in `Orchestrator` spawns nested `Orchestrator` subagents whose file reads run on its fast executor.

To skip the Turn-1 question (including in unattended `agy -p` runs), state your subagent tiers or named models in your prompt or project instructions (`AGENTS.md`). If left unspecified, subagents inherit your active model (`browser` defaults to `flash`). When you opt into tiered routing, faster tiers (`flash_lite`/`flash`) handle mapping and mechanical checks while stronger tiers (`pro` or a named frontier model) handle spec parity, security, and sign-off without swapping your coordinator's model mid-chat.

## What your agent sees

When idle, Antigravity sees only roughly `100` to `150` tokens of skill frontmatter. Once `/orchestrate` runs, it pairs its six-step loop with four bundled reference files under `skills/orchestrate/references/`:

- `starter-prompt.md` handles startup inspection, Git safety, and end-to-end verification, adapted from the OpenAI Cookbook's [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide). Uses your installed `/starter-prompt` copy if present.
- `nonhuman.md` and `ponytail.md` keep execution batched, diffs minimal, and existing helpers reused before adding new abstractions. Uses your installed copies if present.
- `review-rubric.md` always loads from this plugin, and only when spawning read-only reviewers. It ranks findings by impact (`Blocker`, `High`, `Medium`, `Low`) and labels authority (`Spec` for required specification fixes, `Security`, `Hardening` for optional defense-in-depth, or `Hygiene`). Each item includes exact `file:line` citations, test-assertion checks, and estimated diff size (`Est. LOC`).

## How `/orchestrate` works

Unlike `/swarm`, which coordinates peers asynchronously across a shared message board, `/orchestrate` runs a linear six-step loop with one coordinator in charge:

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | Optional read-only `research` (`flash` / `flash_lite`) | Scans large specs or reference repos in parallel before editing; small tasks skip this step. |
| `2. Implement` | Main session (or `self` writers in separate Git worktrees for disjoint units) | Builds each connected unit end to end; bug fixes capture failing output before editing. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, and tests until green; merges separate worktrees back before review. |
| `4. Audit gate` | Read-only `research` reviewers scaled to scope | Uses 1 reviewer on compact scopes and fans out to specialists per subsystem on larger scopes. |
| `5. Triage & fix` | Main coordinator | Deduplicates findings, resolves required `Spec` vs. optional `Hardening` conflicts, checks remediation diff size against `Est. LOC`, and reruns verification. |
| `6. Final sign-off` | Read-only `research` reviewers (multi-unit tasks) | Verifies cross-unit package/config files, checklists, and boundaries; single-unit tasks skip when Step 4 covered the scope. |

Delegated writers below the frontier tier hand work back to the coordinator on four triggers: edits or public signature changes outside their owned paths, two consecutive failures on the same check, unauthorized test weakening, or an unspecified contract branch. Read [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/) for the full tier matrix and examples.

## Compared with built-in `Orchestrator`

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) introduced built-in `Orchestrator` (a planner/executor loop inside one chat) and custom Antigravity SDK pipelines. `/orchestrate` fills the interactive middle ground without SDK boilerplate:

![Built-in Orchestrator mode vs. Antigravity with Agy-Orchestrator](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/native-vs-orchestrator.svg)

| Task | Recommendation | Why |
| :--- | :--- | :--- |
| Multi-step coupled feature, cross-layer bug fix, UI check, or security audit | Use `/orchestrate` | Keeps coupled edits single-authored with zero MCP or hook overhead, and runs cold-context read-only review before wrap-up. |
| Multi-domain `/swarm` boards, turnkey PR/repo reviews, or SHA-256 audited proof bundles | Use [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) | Adds governed `/swarm` planning, `/pr-review`, `/full-review`, `/day-one-review`, and independent transcript/digest verification. |
| Speed-first work where passing unit tests is enough | Stay in built-in `Orchestrator` | Skips post-edit review and finished `1.6x` to `2.2x` faster in completed matched runs. |
| Single-file tweak, copy edit, quick lookup, or prototype | Skip `/orchestrate` | Review and coordination add wait time without enough risk to pay off. |

## Benchmarks vs. built-in `Orchestrator`

We ran four matched four-turn pairs on a three-package Node.js webhook relay fixture: three pairs against built-in `Orchestrator` (two completed cleanly) and one against standalone `Gemini Neon`, with all `70 / 70` standard functional and hygiene checks passing.

Across those runs, `/orchestrate` caught **`8.75` vs. `2.0 / 13`** adversarial security and edge-case probes on average (`3.5x` to `9x` against built-in `Orchestrator`). In both completed built-in `Orchestrator` pairs, it used **12.4% to 23.7% fewer combined non-cache input and output tokens** (60.1% to 71.2% fewer parent input tokens). The tradeoff was higher output and cache-read volume, plus 1.6x to 2.2x longer wall-clock time for review and remediation.

![Adversarial recall vs. non-cache input + output tokens across four matched runs](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/orchestrator-benchmark.svg)

Early results (`4` matched pairs on one 4-turn Node.js workflow, pinned models): directional only. See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/) for per-run input, output, and cache-read breakdowns, turn-by-turn tables, probe details, and caveats.

## Full documentation

- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/): install, `PATH` setup, bundled dependencies, loose-skill archival, and uninstall.
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/): six-step loop, model routing, review rubric, and hand-back triggers.
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/): delegation gate, prompt-cache behavior, read-only shell bounds, and browser staging.
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/): matched runs, turn-by-turn tables, caveats, and audit fixes.
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/): subcommands, flags, exit codes, and `plugin.json` fields.
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/): packaging checks, preflight, test suites, and releases.

## Related projects

Standalone Antigravity plugins that work alone or together (`Agy-Orchestrator` is a pure skill with `0` hooks and `0` MCP for single-coordinator coupled coding and linear review):

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) ([docs](https://paragon-ux.github.io/Agy-Squad/)): Governed `/swarm` boards, manifest-driven cohorts, turnkey review skills (`/pr-review`, `/full-review`, `/day-one-review`), and SHA-256 + transcript-audited evidence bundles.
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver) ([docs](https://paragon-ux.github.io/Agy-Context-Saver/), [Core ACS](https://paragon-ux.github.io/Agy-Context-Saver/core-acs/), [ACS-Transcript](https://paragon-ux.github.io/Agy-Context-Saver/transcript/)): Global `PreToolUse` hook, RTK output compression, and local transcript engine running underneath any session.

## License

MIT License. Copyright (c) 2026 paragon-ux.
