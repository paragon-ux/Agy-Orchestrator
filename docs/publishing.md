# Publishing & Verification

This guide covers the packaging whitelist, preflight checks, automated test matrix, and release workflow for `Agy-Orchestrator`.

## Packaging whitelist

The `"files"` array in `package.json` controls what ships in the published npm tarball:

```json
"files": [
  "assets",
  "bin/agy-orchestrator.mjs",
  "docs",
  "!docs/plans/**",
  "!docs/plans",
  "!docs/reviews/**",
  "!docs/reviews",
  "!docs/assets/social-preview.png",
  "scripts",
  "!scripts/release-preflight.mjs",
  "!scripts/check-syntax.mjs",
  "skills",
  "plugin.json",
  "install.ps1",
  "install.sh",
  "README.md",
  "README.zh-CN.md",
  "README.zh-TW.md",
  "CHANGELOG.md",
  "LICENSE"
]
```

Excluded from the npm tarball:

- `docs/plans/` and `docs/reviews/` (internal maintainer planning and review notes)
- `docs/assets/social-preview.png` (web OpenGraph social card served by GitHub Pages)
- `scripts/release-preflight.mjs` and `scripts/check-syntax.mjs` (maintainer verification scripts)
- `tests/` (unit, conformance, copy-hygiene, and lifecycle test suites)
- `zensical.toml`, `overrides/`, and `site/` (documentation site build config, templates, and generated HTML)
- `scratch/`, `artifacts/`, `.github/`, and temporary files

## Verification pipeline

Run all four stages before tagging a release:

### Stage 1: Release preflight and read-only profile check

```bash
node scripts/release-preflight.mjs
node scripts/install-register.mjs --check
```

`scripts/release-preflight.mjs` checks `package.json` and `plugin.json` metadata parity against `https://antigravity.google/schemas/v1/plugin.json`, and confirms exact SHA-256 digests on both `skills/orchestrate/SKILL.md` and `skills/orchestrate/references/review-rubric.md` plus the `<= 24,000` byte Markdown body limit on `SKILL.md`. It also verifies `CHANGELOG.md` version headings and non-empty release bodies, `docs/publishing.md` suite-count parity (`6` suites), POSIX `0755` script bits, zero git-tracked review or artifact files, `agy plugin validate --strict` (when `agy` is installed), and zero runtime npm dependencies.

### Stage 2: Automated test matrix

```bash
npm test
```

Runs `node scripts/check-syntax.mjs` followed by the automated test matrix. Runs all 6 test suites (using isolated temporary profiles for CLI and installer checks):

1. SHA-256-locked `/orchestrate` skill and review rubric conformance, byte budget, and SHA-256 integrity checks (`tests/test-skill-conformance.mjs`)
2. CLI command dispatch, `--version`, `--help`, `skill-path`, `setup --check`, and `status --json` exit code checks (`tests/test-cli.mjs`)
3. Cross-platform lifecycle installation (symlink and `--copy` modes), idempotent re-runs, unmanaged shim preservation, malformed/symlinked `config.json` fail-closed protection, `--retire-loose-skill` / `--restore-loose-skill` archival, and clean uninstallation (`tests/test-lifecycle-installer.mjs`)
4. Read-only `--check` isolation regression check verifying zero files or directories created on clean and populated profiles (`tests/test-check-only-readonly.mjs`)
5. Public documentation, manifest, release-notes template, and SVG hygiene gate checking prose em/en dashes, internal verdict/UUID/path leaks, SVG wrapper tags, escaped `&` entities, minimum `12px` font sizes, and broken relative links (`tests/test-public-copy-hygiene.mjs`)
6. Package whitelist and tarball boundary self-test (`tests/verify-package.mjs`)

### Stage 3: Tarball and package boundary verification

```bash
npm run verify:package
```

Runs `node tests/verify-package.mjs --self-test` and validates `npm pack --dry-run --json` against the exact required file manifest while rejecting any leaked `tests/`, `scratch/`, `artifacts/`, `site/`, `.cache/`, `.waymark/`, `.env`, `docs/plans/`, `docs/reviews/`, `.tgz`, or `.log` paths.

### Stage 4: Documentation build

```bash
zensical build
```

Validates Markdown links, navigation entries in `zensical.toml`, and adaptive light/dark SVG assets.

## Tagging and publishing (`release-tag.yml`)

Pushing a `v*` tag triggers `.github/workflows/release-tag.yml`. It runs the verification matrix across Linux, macOS, and Windows on Node 22 and 24, drafts the GitHub Release, publishes to npm via OIDC Trusted Publishing (`npm publish --access public --provenance`, using `--tag next` for prereleases), and marks the GitHub Release live only after npm publish succeeds. Verify the published release notes match `CHANGELOG.md`:

```bash
git commit -m "chore(release): v1.0.0"
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin main --follow-tags
```
