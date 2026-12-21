# Publishing & Verification

This guide covers the packaging whitelist, preflight checks, automated test matrix, and release workflow for `Agy-Orchestrator`.

---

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
  "scripts",
  "skills",
  "plugin.json",
  "install.ps1",
  "install.sh",
  "README.md",
  "CHANGELOG.md",
  "LICENSE"
]
```

Excluded from the npm tarball:

- `docs/plans/` and `docs/reviews/` (internal maintainer planning and review notes)
- `tests/` (unit, conformance, copy-hygiene, and lifecycle test suites)
- `zensical.toml` and `site/` (documentation site build config and generated HTML)
- `scratch/`, `artifacts/`, `.github/`, and temporary files

---

## Verification pipeline

Run all four stages before tagging a release:

### Stage 1: Release preflight and read-only profile check

```bash
node scripts/release-preflight.mjs
node scripts/install-register.mjs --check
```

`scripts/release-preflight.mjs` verifies `package.json` and `plugin.json` metadata parity, `https://antigravity.google/schemas/v1/plugin.json` compliance, frozen SHA-256 digests and `<= 24,000` byte Markdown body limits on `skills/orchestrate/SKILL.md` and `skills/orchestrate/references/review-rubric.md`, `CHANGELOG.md` version headings, `docs/publishing.md` test suite count parity (6 suites), executable `0755` bits on POSIX scripts, zero git-tracked `docs/reviews/` or `artifacts/` files, `agy plugin validate --strict` (when `agy` is installed), and zero runtime npm dependencies.

### Stage 2: Automated test matrix

```bash
npm test
```

Runs `node scripts/check-syntax.mjs` followed by the automated test matrix. Runs all 6 test suites in isolated temporary profiles:

1. Frozen `/orchestrate` skill and review rubric conformance, byte budget, relative link, and SHA-256 integrity checks (`tests/test-skill-conformance.mjs`)
2. CLI command dispatch, `--version`, `--help`, `skill-path`, `setup --check`, and `status --json` exit code checks (`tests/test-cli.mjs`)
3. Cross-platform lifecycle installation (symlink and `--copy` modes), idempotent re-runs, unmanaged shim preservation, malformed/symlinked `config.json` fail-closed protection, `--retire-loose-skill` / `--restore-loose-skill` archival, and clean uninstallation (`tests/test-lifecycle-installer.mjs`)
4. Read-only `--check` isolation regression check verifying zero files or directories created on clean and populated profiles (`tests/test-check-only-readonly.mjs`)
5. Public documentation, manifest, and SVG hygiene gate checking for prose em/en dashes, internal verdict or UUID leaks, XML well-formedness, and broken relative links (`tests/test-public-copy-hygiene.mjs`)
6. Package whitelist and tarball boundary self-test (`tests/verify-package.mjs`)

### Stage 3: Tarball and package boundary verification

```bash
npm run verify:package
```

Runs `node tests/verify-package.mjs --self-test` and validates `npm pack --dry-run --json` against the exact required file manifest while rejecting any leaked `tests/`, `scratch/`, `docs/plans/`, `docs/reviews/`, `.tgz`, or `.log` paths.

### Stage 4: Documentation build

```bash
zensical build
```

Validates Markdown links, navigation entries in `zensical.toml`, and adaptive light/dark SVG assets.

---

## Tagging and publishing (`release-tag.yml`)

Pushing a `v*` tag triggers `.github/workflows/release-tag.yml`, which runs the verification matrix across Linux, macOS, and Windows on Node 22 and 24, creates the GitHub Release, and publishes to npm via OIDC Trusted Publishing (`npm publish --access public --provenance`). After the tag workflow creates the GitHub Release, verify or update the release body (`gh release edit vX.Y.Z --notes-file ...`) with plain-English user-facing notes matching `CHANGELOG.md`:

```bash
git commit -m "chore(release): v1.0.0"
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin main --follow-tags
```
