# CLI & Plugin Reference

`Agy-Orchestrator` provides the `agy-orchestrator` CLI for managing plugin installation, health verification, and clean uninstallation across Linux, macOS, and Windows.

## `agy-orchestrator` CLI

```text
Usage:
  agy-orchestrator <command> [options]

Commands:
  setup [options]     Install or synchronize the Agy-Orchestrator plugin and CLI shim
  status [--json]     Verify plugin installation, skill files, CLI shim, and enablement
  uninstall [options] Remove the plugin link/copy and managed CLI shim
  skill-path          Print the resolved path to bundled skills/orchestrate/SKILL.md
  --help | -h         Show CLI usage help (or help)
  --version | -v      Print CLI version (or version)
```

### `agy-orchestrator setup` (alias: `install`)

Installs or updates `~/.gemini/config/plugins/agy-orchestrator` and the managed CLI shim under `~/.gemini/antigravity/bin/`.

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--check` | `false` | Strictly read-only preflight inspection. Validates existing `config.json` (if present) and reports detected components without creating or modifying any files or directories. |
| `--copy` | `false` | Forces a standalone directory copy into `~/.gemini/config/plugins/agy-orchestrator` even when running from a persistent local git checkout (`npx` installs use copy mode automatically). |
| `--retire-loose-skill` | `false` | Archives any pre-existing loose `~/.gemini/config/skills/orchestrate` directory to `~/.gemini/config/backups/agy-orchestrator/loose-skill-orchestrate` (`0700` directory outside `skills/`) so the plugin skill is not shadowed or duplicated. |
| `--silent` | `false` | Suppresses standard informational stdout lines (errors still exit non-zero). |

### `agy-orchestrator status` (alias: `health`)

Audits all installation layers and exits `0` when complete and enabled, or `1` when any component is missing, corrupt, or disabled.

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--json` | `false` | Emits structured JSON describing `isInstalled`, `isComplete`, `version`, `details.plugin`, `details.cliShim`, `details.config`, and `details.looseSkill`. |
| `--silent` | `false` | Suppresses console output while setting the process exit code (`0` or `1`). |

Example `--json` payload:

```json
{
  "isInstalled": true,
  "isComplete": true,
  "version": "1.1.0",
  "details": {
    "plugin": {
      "exists": true,
      "target": "/path/to/Agy-Orchestrator",
      "isSymlink": true,
      "brokenSymlink": false,
      "isCopyFallback": false,
      "pointsElsewhere": false,
      "version": "1.1.0",
      "versionMismatch": false,
      "skillFilesPresent": true,
      "path": "/home/user/.gemini/config/plugins/agy-orchestrator"
    },
    "cliShim": {
      "exists": true,
      "onPath": true,
      "dir": "/home/user/.gemini/antigravity/bin",
      "shims": ["agy-orchestrator"],
      "unmanagedConflicts": []
    },
    "config": {
      "exists": true,
      "corrupt": false,
      "error": null,
      "enabled": true
    },
    "looseSkill": {
      "exists": false,
      "path": "/home/user/.gemini/config/skills/orchestrate",
      "backupExists": false,
      "backupPath": "/home/user/.gemini/config/backups/agy-orchestrator/loose-skill-orchestrate"
    }
  }
}
```

### `agy-orchestrator uninstall` (alias: `remove`)

Removes `~/.gemini/config/plugins/agy-orchestrator` and any managed `agy-orchestrator` shim in `~/.gemini/antigravity/bin/` carrying the `AGY_ORCHESTRATOR_MANAGED_SHIM` marker. Unmanaged binaries and `~/.gemini/config/config.json` are left untouched.

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--restore-loose-skill` | `false` | Restores an archived `~/.gemini/config/backups/agy-orchestrator/loose-skill-orchestrate` backup back to `~/.gemini/config/skills/orchestrate` if that target path is currently unoccupied. |
| `--silent` | `false` | Suppresses standard informational stdout lines. |

### `agy-orchestrator skill-path`

Prints the absolute filesystem path to the bundled `skills/orchestrate/SKILL.md` file (useful for workspace test harnesses and CI conformance checks).

## Environment variables

| Variable | Purpose |
| :--- | :--- |
| `AGY_TEST_PROFILE_DIR` | Overrides `os.homedir()` in `scripts/install-register.mjs` so automated tests and contributor checks run inside disposable temporary profiles without touching `~/.gemini`. |

## Plugin manifest (`plugin.json`)

`plugin.json` validates against Google Antigravity's official `https://antigravity.google/schemas/v1/plugin.json` schema and `agy plugin validate --strict`:

- `name` is `"agy-orchestrator"` (global unique plugin identifier) and `displayName` is `"Agy-Orchestrator"`.
- `logo` points to `"assets/logo.svg"` (128x128 dual-theme SVG octagon gate crest).
- `skills/orchestrate/SKILL.md` exposes the `/orchestrate` slash command (`22,380 / 24,000` bytes Markdown body) and pairs with four bundled reference files under `skills/orchestrate/references/`: `review-rubric.md` (always loaded from this plugin when spawning read-only reviewers), plus `starter-prompt.md`, `nonhuman.md`, and `ponytail.md` (used when standalone copies are not installed).
- Open `customization://agy-orchestrator` inside Antigravity Desktop IDE to view or toggle the plugin (refresh the UI or restart the desktop app if the local directory cache has not updated).
