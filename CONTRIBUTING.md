# Contributing

Issues and pull requests are welcome. For behavior-changing work on `/orchestrate` or the installer, open an issue first so orchestration semantics, token budgets, and installation impact can be discussed before changes land.

## Development environment

- Use a maintained Node.js release line. CI tests Node 22 and 24 on Windows, macOS, and Linux.
- Runtime npm dependencies must remain zero.
- Do not run the installer against your normal Antigravity profile while testing installer changes. Always pass an isolated `AGY_TEST_PROFILE_DIR` directory.
- Never attach raw conversation transcripts, access tokens, or personal configuration files to a public issue. Redact logs before sharing.

## Before submitting a pull request

Run the following in a clean checkout after applying your changes:

```bash
node scripts/release-preflight.mjs
npm test
npm run verify:package
git diff --check
```

If you changed `skills/orchestrate/SKILL.md` or `skills/orchestrate/references/review-rubric.md` on purpose, run `npm run digests:update` first. It refreshes the frozen SHA-256 digests in `scripts/release-preflight.mjs` and `tests/test-skill-conformance.mjs` along with the line-count locks in `tests/test-skill-conformance.mjs`. Review that diff and update benchmark applicability in `docs/benchmarks.md` per `ADR-002`.

`scripts/release-preflight.mjs` is strictly read-only. It checks `package.json` and `plugin.json` metadata, skill body byte budgets, npm file inclusion, parity between documented and executed test suites, and required policy files.

## Skill and installer changes

A pull request touching `skills/orchestrate/` or `scripts/install-register.mjs` must keep:

- `skills/orchestrate/SKILL.md` Markdown body under Antigravity's 24,000-byte preloaded truncation limit, with clear positive and negative YAML `description` triggers.
- Stack-neutral, VCS-safe guidance that works standalone and alongside optional companion plugins without hardcoding repository coupling.
- Fresh-profile installation, idempotent re-runs, read-only `--check`, malformed `config.json` fail-closed inspection, unmanaged CLI shim preservation, and clean uninstallation covered by isolated regression tests.

## Authoritative sources

Update the owning file below when a claim or invariant changes, and keep summaries in `README.md` and `docs/index.md` aligned with it (do not add a competing root `ARCHITECTURE.md`):

| Claim or topic | Authoritative file |
| :--- | :--- |
| Runtime skill instructions, delegation prompt rules, and review rubric | [skills/orchestrate/SKILL.md](skills/orchestrate/SKILL.md) (plus `skills/orchestrate/references/review-rubric.md`) |
| Architecture, Delegation Gate checks, cache-swap handling, and containment bounds | [docs/architecture.md](docs/architecture.md) |
| Six-step loop, model selection matrix, representative workflows, and rubric overview | [docs/workflow.md](docs/workflow.md) |
| Benchmark methodology, full telemetry tables, probe matrix, caveats, and example audit fixes | [docs/benchmarks.md](docs/benchmarks.md) |
| Durable design decisions and invariants (`ADR-001` through `ADR-005`) | [DECISIONS.md](DECISIONS.md) |

## Pull requests

- Explain the user-visible behavior change and compatibility impact in plain English.
- Include automated tests for regressions and edge cases.
- Update `README.md`, `docs/`, and `CHANGELOG.md` when behavior, CLI flags, platform support, or release steps change.
- Keep package version updates in release commits rather than feature pull requests unless requested by maintainers.

## Review and conduct

Contributors are expected to follow `CODE_OF_CONDUCT.md`.
