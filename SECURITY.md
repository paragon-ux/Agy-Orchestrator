# Security Policy

## Supported releases

Security fixes target the latest minor release (`1.x`).

## Reporting a vulnerability

Do **not** report exploitable details in a public issue or pull request.

Use GitHub's **private vulnerability reporting** from this repository's Security tab. Include the affected version or commit, operating system, Node.js version, impact, minimal reproduction steps, and redacted logs. Never attach raw Antigravity transcript files or user credentials.

## Response targets

Maintainers aim to acknowledge reports within 7 calendar days and provide a status update within 14 calendar days. Please allow time for triage and a coordinated fix before public disclosure.

## Security-sensitive areas

`Agy-Orchestrator` ships as a pure-skill Google Antigravity plugin (`skills/orchestrate/SKILL.md` and four bundled reference files under `skills/orchestrate/references/`: `review-rubric.md`, `starter-prompt.md`, `nonhuman.md`, and `ponytail.md`) with a zero-dependency Node.js installer (`scripts/install-register.mjs` and `bin/agy-orchestrator.mjs`). It installs zero background daemons, zero network services, zero MCP servers, and zero lifecycle hooks.

### Installer and profile safety (`v1.x`)

1. **Zero mutation of `config.json`, `hooks.json`, or `mcp_config.json`:** Antigravity enables discovered plugins without `"enabled": false` automatically. `scripts/install-register.mjs` never writes to `~/.gemini/config/config.json`, avoiding concurrent setting or permission-grant overwrites. When `config.json` exists, `setup` and `status` inspect it strictly read-only via `O_NOFOLLOW` regular-file checks (`openRegularFile`) and fail closed if the file is a symlink or contains malformed JSON.
2. **Managed CLI shim markers:** CLI shims installed under `~/.gemini/antigravity/bin/` carry an explicit `AGY_ORCHESTRATOR_MANAGED_SHIM` marker (`0755` on POSIX). Neither `setup` nor `uninstall` overwrites or deletes an unmanaged executable at that path.
3. **Ephemeral `npx` copy safety vs. local checkout links:** When invoked from a temporary `npx` cache or `node_modules` tree, `setup` copies only whitelisted plugin files (`assets/`, `bin/`, `docs/` excluding `plans/` and `reviews/`, `scripts/`, `skills/`, `plugin.json`, `package.json`, `install.sh`, `install.ps1`, `README.md`, `CHANGELOG.md`, `LICENSE`) into `~/.gemini/config/plugins/agy-orchestrator`. When invoked from a persistent local git checkout, it creates a directory symlink (or Windows junction, falling back to a clean copy).
4. **Opt-in loose skill archival:** If a pre-existing loose global skill exists at `~/.gemini/config/skills/orchestrate`, `setup` leaves it untouched by default and reports its presence in `status`. Passing `--retire-loose-skill` moves it into `~/.gemini/config/backups/agy-orchestrator/loose-skill-orchestrate` (`0700` directory outside `skills/` so Antigravity does not double-scan it), and `uninstall --restore-loose-skill` restores it cleanly.

### Runtime orchestration boundaries

- **Prompt-level read-only subagent guardrails:** `skills/orchestrate/SKILL.md` routes read-only mapping and Audit Gate reviews through `TypeName: "research"`. Because some Antigravity runtimes expose `run_command` to `research` subagents in `Workspace: "inherit"`, `/orchestrate` briefs explicitly forbid file edits, state-mutating commands, builds, formatters, installs, and test runners, and require the coordinator to verify working-tree status on return. This is a cooperating-agent workflow discipline, not an OS-kernel sandbox.
- **Split-host browser sandbox containment:** For `TypeName: "browser"` verification, `/orchestrate` stages local reference files in `<Artifact Directory Path>/browser_sandbox/references/` and upload fixtures in `browser_sandbox/uploads/`, pre-authorizing in-memory `locator.setInputFiles({ name, mimeType, buffer })` only for small non-secret text or JSON fixtures when split-host paths (such as WSL Linux paired with a Windows browser host) cannot see `uploads/`, and forbidding host filesystem probes outside the active workspace.
