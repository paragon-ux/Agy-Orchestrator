# Changelog

All notable changes to `Agy-Orchestrator` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-28

### Added

- Bundled three companion skill reference files under `skills/orchestrate/references/` (`starter-prompt.md`, `nonhuman.md`, and `ponytail.md`) and updated `skills/orchestrate/SKILL.md` so `/orchestrate` falls back to its bundled copies automatically when standalone skills are not installed.
- Added `npm run digests:update` (`tests/update-frozen-digests.mjs`) for contributors to refresh frozen skill and rubric SHA-256 digests and line-count locks after intentional edits.
- Added OpenGraph metadata templates (`overrides/main.html`), a `<= 255`-character package description guard in `scripts/release-preflight.mjs`, bundled-reference presence assertions across `verify-package.mjs`, `release-preflight.mjs`, and `install-register.mjs`, and persistent Windows PATH plus reload reminders in `scripts/install-register.mjs`.
- Documented the built-in and bundled components `/orchestrate` relies on, noted the maintainer `agy 1.6.1` (Linux/WSL2) environment in `docs/installation.md`, and updated `ADR-005` in `DECISIONS.md` to record the Quickstart-first `README.md` layout.

### Changed

- Reorganized `README.md` into shorter sections (`Quickstart`, `What you get`, `What you type`, `What your agent sees`, `How /orchestrate works`, `Compared with built-in Orchestrator`, and `Benchmarks`), surfaced upfront benchmark metrics with explicit tradeoffs, reported idle frontmatter as roughly `100` to `150` tokens, documented the primary model boundary and inline model pinning, switched image and license links to absolute GitHub URLs for `npmjs.com`, and added the live code-scanning badge.
- Shortened `package.json`, `plugin.json`, and `zensical.toml` descriptions so npm no longer truncates the package description at 255 characters, expanded npm keywords and capability-focused `plugin.json` keywords and `suggestedPrompts`, normalized `repository.url` to `git+https://`, and excluded `scripts/release-preflight.mjs`, `scripts/check-syntax.mjs`, and `docs/assets/social-preview.png` from published npm tarballs.
- Refined `assets/logo.svg` and `docs/assets/logo.svg` with WCAG-safe light and dark interior contrast, added white pill contrast backing for the Zensical header logo in `docs/stylesheets/extra.css`, synced `docs/index.md`, `docs/benchmarks.md`, `docs/tools.md`, `SECURITY.md`, and the two benchmark SVGs to current terminology (`combined non-cache input and output tokens` and `0 hooks, 0 MCP`), and added `Related projects` links on `docs/index.md`.
- Clarified that subagents inherit your active model unless you select tiered routing (`browser` defaults to `flash`), added `@latest` to `npx` upgrade commands in `release-tag.yml` and installer hints, and added `wt/` to `.gitignore`.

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
