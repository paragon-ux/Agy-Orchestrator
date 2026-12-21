# Changelog

All notable changes to `Agy-Orchestrator` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-20

### Added

- Packaged the `/orchestrate` skill (`skills/orchestrate/SKILL.md`) and structured Audit Gate review rubric (`skills/orchestrate/references/review-rubric.md`) as a zero-dependency Google Antigravity plugin (`plugin.json` conforming to `https://antigravity.google/schemas/v1/plugin.json`).
- Added Gemini 4 model handshake and capability-tier routing (`flash_lite`, `flash`, `pro`, `inherit`, and explicit named `Gemini Helium`, `Gemini Hydrogen`, `Gemini Neon`, and `Gemini Carbon` tiers), including guidance for pairing standalone frontier sign-off reviewers when the primary session uses native `Orchestrator` mode and `enter_plan_mode` wakeup guards before Step 5 triage.
- Added the three-check Delegation Gate and coupled-package single-author rule, keeping shared in-flight contracts, proxies, and non-isolated test state single-authored while isolating concurrent disjoint writers in `Workspace: "branch"` or `"share"` worktrees with four mechanical hand-back triggers.
- Added scope-gated Audit Gate consolidation (`1` combined security and contract-parity reviewer up to roughly 2,500 inspected lines across 15 files, fanning out domain specialists on larger scopes), lazy `references/review-rubric.md` loading, Pure Yield handling on partial-wave subagent wakeups, and `Est. LOC` remediation diff checks.
- Added effect-based `TypeName: "research"` shell guardrails, read-only `git -C <workspace> diff` inspection without temporary workspace diff files, and `TypeName: "browser"` (`Model: "flash"`) staging rules with pre-authorized in-memory `locator.setInputFiles({ name, mimeType, buffer })` fallback for small non-secret text or JSON fixtures on split-host setups.
- Added the cross-platform `agy-orchestrator` CLI (`setup`, `status`, `uninstall`, `skill-path`) and `install.sh` / `install.ps1` wrappers with read-only `O_NOFOLLOW` `config.json` inspection, managed CLI shim markers, opt-in `--retire-loose-skill` / `--restore-loose-skill` archival, release preflight checks, and six automated test suites.
