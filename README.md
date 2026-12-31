<p align="center">
  <img src="https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/assets/logo.svg" width="140" alt="Agy-Orchestrator octagonal gate crest enclosing a coordinator node and three subagent lanes">
</p>

<h1 align="center">Agy-Orchestrator</h1>

<p align="center"><strong>Zero-Hook, Zero-MCP Subagent Orchestration &amp; Fresh-Context Review Plugin for Google Antigravity</strong></p>

<p align="center">
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/CHANGELOG.md"><img src="https://img.shields.io/github/v/tag/paragon-ux/Agy-Orchestrator?label=version&amp;sort=semver&amp;style=flat-square&amp;color=38BDF8&amp;labelColor=0F172A" alt="version"></a>
  <a href="https://www.npmjs.com/package/agy-orchestrator"><img src="https://img.shields.io/npm/v/agy-orchestrator?style=flat-square&amp;logo=npm&amp;logoColor=white&amp;color=CB3837&amp;labelColor=0F172A" alt="npm version"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/installation/"><img src="https://img.shields.io/badge/node-%3E%3D22-22C55E?style=flat-square&amp;logo=node.js&amp;logoColor=white&amp;labelColor=0F172A" alt="Node.js >= 22"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/package.json"><img src="https://img.shields.io/badge/runtime%20deps-0-38BDF8?style=flat-square&amp;labelColor=0F172A" alt="Runtime Dependencies: 0"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/installation/"><img src="https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows-64748B?style=flat-square&amp;labelColor=0F172A" alt="Platforms: Linux, macOS, Windows"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&amp;labelColor=0F172A" alt="License: MIT"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml"><img src="https://img.shields.io/github/actions/workflow/status/paragon-ux/Agy-Orchestrator/ci-matrix.yml?branch=main&amp;label=CI&amp;style=flat-square&amp;labelColor=0F172A" alt="CI"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/github-code-scanning/codeql"><img src="https://img.shields.io/github/actions/workflow/status/paragon-ux/Agy-Orchestrator/github-code-scanning%2Fcodeql?branch=main&amp;label=CodeQL&amp;style=flat-square&amp;labelColor=0F172A" alt="CodeQL"></a>
</p>

<p align="center"><strong>English</strong> &middot; <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/README.zh-CN.md">简体中文</a> &middot; <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/README.zh-TW.md">繁體中文</a> &middot; <a href="#quick-start">Quick Start</a> &middot; <a href="#how-orchestrate-works">How It Works</a> &middot; <a href="#benchmarks-vs-built-in-orchestrator">Benchmarks</a> &middot; <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/CHANGELOG.md">Changelog</a></p>

**Agy-Orchestrator** adds `/orchestrate` to Google Antigravity with zero hooks, MCP servers, or SDK setup. It keeps connected edits in one continuous main session to preserve prompt cache instead of swapping models mid-chat, spawning native `research`, `self`, and `browser` subagents only at defined review checkpoints or when work splits cleanly.

| Adversarial Bug Recall | Combined Non-Cache Tokens | Parent Input Tokens | Footprint &amp; Setup |
| :---: | :---: | :---: | :---: |
| **`8.75 vs. 2.0 / 13`**<br><sub>`3.5x` to `9x` vs. built-in `Orchestrator`</sub> | **`-12.4%` to `-23.7%`**<br><sub>on completed `Orchestrator` pairs</sub> | **`-60.1%` to `-71.2%`**<br><sub>`70/70` standard checks passed</sub> | **`0` Hooks &middot; `0` MCP**<br><sub>`0` runtime deps &middot; `~100-150` idle tok</sub> |

---

## Quick Start

Requires **Node.js 22+** and Google Antigravity (`agy` CLI or Desktop IDE) on Linux, macOS, or Windows (`0` runtime dependencies).

```bash
# Install the plugin and managed command-line shortcut
npx --package=agy-orchestrator agy-orchestrator setup

# Verify plugin link, bundled skill files, and enablement
npx --package=agy-orchestrator agy-orchestrator status
```

> [!TIP]
> Reload Antigravity Desktop IDE or open a new `agy` session after setup, then run `/orchestrate` directly in chat.

```text
/orchestrate Reproduce and fix the intermittent 401 webhook signature drops under burst traffic
```

What `setup` touches:

- Links or copies the plugin into `~/.gemini/config/plugins/agy-orchestrator` and adds a command-line shortcut in `~/.gemini/antigravity/bin`.
- Leaves `config.json`, `hooks.json`, and `mcp_config.json` untouched, and installs no hooks, MCP servers, or background daemons.
- For `PATH` setup, local checkouts, or archiving an older standalone skill copy (`--retire-loose-skill`), see [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/).

### To undo it

```bash
# Pause without uninstalling (hides the short skill summary loaded at startup)
agy plugin disable agy-orchestrator

# Remove only the plugin and command-line shortcut
npx --package=agy-orchestrator agy-orchestrator uninstall
```

You can also skip `/orchestrate` anytime to pause. Uninstalling leaves `config.json`, other plugins, and unmanaged binaries untouched, and clears on reload or in a new session.

## What you get

- Small fixes stay in your main chat with zero extra subagents. Reviewers and isolated workers spin up only when the task is large enough to benefit.
- Related changes across files or packages stay single-authored so parallel writers never collide on shared files and interfaces. Only independent packages or repositories run in separate Git worktrees.
- Larger diffs get a fresh read-only `research` review (without the writer's assumptions) before wrap-up, scaling from one reviewer on compact scopes (up to roughly 2,500 lines across 15 files) to subsystem specialists on bigger changes.
- Live DOM and visual checks run in an isolated `browser` subagent (`flash` by default), keeping UI noise out of your main coding session.

## What you type

Run `/orchestrate <task>` directly in chat. Pick a standalone primary model (such as `Gemini Neon` or `Gemini Carbon`) in the model selector or `/model`. `/orchestrate` cannot switch your active primary model mid-chat, and leaving `inherit` active under built-in `Orchestrator` launches nested `Orchestrator` subagents instead of a single chosen model.

Subagent model selection works as follows:

- When your preference is unset, `/orchestrate` asks one short question before spawning subagents (`inherit`, per-role tiering, or named models).
- To skip that question (including in unattended `agy -p` runs), name your preferred tiers or models in your prompt or in `AGENTS.md`; unspecified subagents inherit your active model (`browser` defaults to `flash`).
- When you choose tiered routing, faster tiers (`flash_lite` or `flash`) handle mapping and mechanical checks, while stronger tiers (`pro` or a named top-tier model) handle spec parity, security, and sign-off without swapping your main model mid-chat.

## What your agent sees

When idle, Antigravity sees only a short skill summary loaded at startup (`~100` to `150` tokens). Once `/orchestrate` runs, it pairs its six-step loop with four bundled reference files under `skills/orchestrate/references/`:

- `starter-prompt.md` handles startup inspection, Git safety, and end-to-end verification, adapted from the OpenAI Cookbook's [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide). Reuses your installed `/starter-prompt` copy if present.
- `nonhuman.md` and `ponytail.md` keep tool calls batched, diffs minimal, and existing helpers reused before adding new abstractions. Reuses your installed copies if present.
- `review-rubric.md` always loads from this plugin, and only when spawning read-only reviewers. It ranks findings by impact (`Blocker`, `High`, `Medium`, `Low`) and tags each category (`Spec` for required specification fixes, `Security`, `Hardening` for optional defense-in-depth, or `Hygiene`). Each item includes exact `file:line` citations, test-assertion checks, and estimated lines changed (`Est. LOC`).

## How `/orchestrate` works

Unlike `/swarm`, which coordinates peers asynchronously across a shared message board, `/orchestrate` runs a linear six-step loop with one coordinator in charge:

| Step | Owner | What happens |
| :--- | :--- | :--- |
| `1. Map` | `research` (optional) | Scans large specs or reference repos in parallel (`flash` / `flash_lite`) before editing; small tasks skip this step. |
| `2. Implement` | Main session / `self` | Builds each connected unit end to end (independent units can run in separate Git worktrees via `self`); bug fixes capture failing output before editing. |
| `3. Verify locally` | Unit owner | Runs formatting, lint, and tests until green; merges separate worktrees back before review. |
| `4. Audit gate` | `research` (read-only) | Runs fresh-context review with 1 reviewer on compact scopes, fanning out to subsystem specialists on larger changes. |
| `5. Triage & fix` | Coordinator | Deduplicates findings, resolves required `Spec` vs. optional `Hardening` conflicts, checks fix size against `Est. LOC`, and reruns verification. |
| `6. Final sign-off` | `research` (read-only) | Verifies cross-unit package/config files, checklists, and boundaries on multi-unit tasks; single-unit tasks skip when Step 4 covered the scope. |

Delegated writers below the top reasoning tier hand work back to the coordinator in any of four cases:

- An edit or public signature change falls outside their assigned paths.
- The same check fails twice in a row.
- Proceeding would weaken or remove a test without permission.
- The task hits an unclear or undocumented requirement.

Read [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/) for the full tier matrix and examples.

## Compared with built-in `Orchestrator`

Google's [Gemini 4 Hydrogen and Orchestrator announcement](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) introduced built-in `Orchestrator` (a planner/executor loop inside one chat) and custom Antigravity SDK pipelines. `/orchestrate` fills the interactive middle ground without SDK boilerplate:

![Built-in Orchestrator mode vs. Antigravity with Agy-Orchestrator](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/native-vs-orchestrator.svg)

| Task | Recommendation | Why |
| :--- | :--- | :--- |
| Multi-step coupled feature, cross-layer bug fix, UI check, or security audit | Use `/orchestrate` | Keeps coupled edits single-authored with zero MCP or hook overhead, and runs fresh-context read-only review before wrap-up. |
| Multi-domain `/swarm` boards, ready-to-run PR/repo reviews, or SHA-256 audited proof bundles | Use [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) | Adds governed `/swarm` planning, `/pr-review`, `/full-review`, `/day-one-review`, and independent transcript/digest verification. |
| Speed-first work where passing unit tests is enough | Stay in built-in `Orchestrator` | Skips post-edit review and finished `1.6x` to `2.2x` faster in completed matched runs. |
| Single-file tweak, copy edit, quick lookup, or prototype | Skip `/orchestrate` | Review and coordination add wait time without enough risk to pay off. |

## Benchmarks vs. built-in `Orchestrator`

We ran four matched four-turn pairs on a three-package Node.js webhook relay sample app: three pairs against built-in `Orchestrator` (two completed cleanly) and one against standalone `Gemini Neon`, with all `70 / 70` standard functional and hygiene checks passing.

Across those runs, `/orchestrate` caught **`8.75` vs. `2.0 / 13`** adversarial security and edge-case probes on average (`3.5x` to `9x` against built-in `Orchestrator`). In both completed built-in `Orchestrator` pairs, it used **12.4% to 23.7% fewer combined non-cache input and output tokens** (60.1% to 71.2% fewer parent input tokens). The tradeoff was higher output and cache-read volume, plus 1.6x to 2.2x longer wall-clock time for review and remediation.

![Adversarial recall vs. non-cache input + output tokens across four matched runs](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/orchestrator-benchmark.svg)

Early results (`4` matched pairs on one 4-turn Node.js workflow, pinned models): directional only. See [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/) for per-run input, output, and cache-read breakdowns, turn-by-turn tables, probe details, and caveats.

## Full documentation

- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/): install, `PATH` setup, bundled dependencies, archiving older standalone skills, and uninstall.
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/): six-step loop, model routing, review rubric, and hand-back triggers.
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/): delegation gate, prompt-cache behavior, read-only shell bounds, and browser staging.
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/): matched runs, turn-by-turn tables, caveats, and audit fixes.
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/): subcommands, flags, exit codes, and `plugin.json` fields.
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/): packaging checks, preflight, test suites, and releases.

## Related projects

Standalone Antigravity plugins that work alone or together (`Agy-Orchestrator` is a pure skill with `0` hooks and `0` MCP for single-coordinator coupled coding and linear review):

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) ([docs](https://paragon-ux.github.io/Agy-Squad/)): Governed `/swarm` boards, subagent review groups, ready-to-run review commands (`/pr-review`, `/full-review`, `/day-one-review`), and SHA-256 + transcript-audited evidence bundles.
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver) ([docs](https://paragon-ux.github.io/Agy-Context-Saver/), [Core ACS](https://paragon-ux.github.io/Agy-Context-Saver/core-acs/), [ACS-Transcript](https://paragon-ux.github.io/Agy-Context-Saver/transcript/)): `v3.0` global `PreToolUse` hook, RTK output compression, **Visual Context Pack** for bulk multi-file code reads (`agy-context pack`), and local transcript recall running underneath any session.

## License

MIT License. Copyright (c) 2026 paragon-ux.
