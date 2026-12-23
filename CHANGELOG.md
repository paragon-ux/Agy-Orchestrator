# Changelog

All notable changes to `Agy-Orchestrator` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Bundled `starter-prompt`, `nonhuman`, and `ponytail` under `skills/orchestrate/references/`, so `/orchestrate` no longer points to skills it does not ship. It still prefers an installed copy.
- Added `npm run digests:update` for contributors. It refreshes the frozen skill and rubric digests after an intentional edit.
- Listed the built-in and bundled pieces `/orchestrate` relies on in the installation guide.

### Changed

- Reordered the README so the first screen covers what `/orchestrate` is, the install and run commands, and what you get, including model routing as core execution strategy and the one-question prompt before spawning subagents. Added a Scope discipline section documenting the bundled `starter-prompt.md` (linking the OpenAI Cookbook's Codex Prompting Guide), `nonhuman.md`, `ponytail.md`, and `review-rubric.md` files alongside how they curb scope expansion and line-count growth. The six-step loop and comparison with built-in `Orchestrator` moved below Quickstart, and the benchmark numbers stay in the Benchmarks section.
- Removed README wording that implied reviewers are a different model from the author. Subagents inherit your model unless you choose otherwise.
- Ignored the local `wt/` worktree folder in Git.

## [1.0.1] - 2026-12-21

### Changed

- Added a Related projects section to the README that links Agy-Squad, Agy-Orchestrator, and Agy-Context-Saver and notes that each works alone and together.
- Updated the package, plugin, and docs site descriptions to say the plugin is standalone and compatible with the other two.

## [1.0.0] - 2026-12-21

### Added

- Packaged the `/orchestrate` skill (`skills/orchestrate/SKILL.md`) and structured review rubric (`skills/orchestrate/references/review-rubric.md`) as a zero-dependency Google Antigravity plugin (`590` bytes of idle frontmatter; no background daemons, hooks, or MCP servers).
- Added Gemini 4 model selection and tier routing (`flash_lite`, `flash`, `pro`, `inherit`, and explicit `Gemini Helium`, `Gemini Hydrogen`, `Gemini Neon`, and `Gemini Carbon` tiers), including guidance for pairing frontier sign-off reviewers when running under built-in `Orchestrator` mode.
- Added proportional subagent gating across Antigravity's built-in roles (`research`, `self`, and `browser`): keeps connected packages and small diffs with one owner, isolates parallel writers in separate Git worktrees only when interfaces are independent, and sets four mechanical hand-back triggers so workers return blocked or ambiguous edits to the main coordinator.
- Added scope-sized read-only review gates (one consolidated security and contract reviewer on compact scopes up to roughly `2,500` lines across `15` files, scaling to domain specialists on larger repositories with no fixed cap), lazy rubric loading, and estimated-diff-size bounds during remediation.
- Added read-only shell guardrails for `research` reviewers (permitting read-only search, `git diff`, and stateless probes while forbidding edits or test runners) and live browser staging rules (`flash` default) with an in-memory upload fallback for small non-secret text or JSON fixtures on split-host environments such as WSL2.
- Added the cross-platform `agy-orchestrator` CLI (`setup`, `status`, `uninstall`, `skill-path`) and `install.sh` / `install.ps1` installers with fail-closed `config.json` inspection, opt-in loose-skill archival (`--retire-loose-skill` / `--restore-loose-skill`), release preflight checks, and six automated test suites.
