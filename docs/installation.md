# Installation & Setup

`Agy-Orchestrator` installs on Linux, macOS, and Windows with zero external npm runtime dependencies.

## Prerequisites

- Node.js 22.0.0 or newer (`>=22` required; tested on Node 22 and 24 across Linux, macOS, and Windows).
- Google Antigravity Desktop IDE or CLI (`agy`). The maintainer environment runs `agy` 1.6.1 on Linux (WSL2).

### What `/orchestrate` relies on

Nothing outside the plugin needs to be installed. The skill uses these pieces:

| Piece | Where it comes from |
| :--- | :--- |
| `research`, `self`, and `browser` subagent types | Built into Antigravity |
| `/antigravity-guide` | Built-in Antigravity skill |
| `/starter-prompt`, `/nonhuman`, and `/ponytail` | Bundled under `skills/orchestrate/references/` (`starter-prompt.md`, `nonhuman.md`, `ponytail.md`). The skill reads an installed copy first and falls back to the bundled file. |
| Review rubric | Bundled as `skills/orchestrate/references/review-rubric.md` |

## Installation methods

### Option 1: NPX installation (recommended)

Run the installer to copy the plugin into your Antigravity profile and install the `agy-orchestrator` CLI shim:

```bash
npx --package=agy-orchestrator agy-orchestrator setup
```

`agy-orchestrator setup` performs three safe operations:

1. Validates any existing `~/.gemini/config/config.json` read-only via `O_NOFOLLOW` regular-file checks (failing closed without writing if `config.json` is malformed or symlinked). Because pure-skill plugins without `"enabled": false` are enabled automatically by Antigravity, setup never writes to `config.json`, `hooks.json`, or `mcp_config.json` (if you previously disabled the plugin in `config.json`, re-enable it via `agy plugin enable agy-orchestrator` or the Customizations UI).
2. Copies the allowlisted plugin bundle from `package.json` `"files"` into `~/.gemini/config/plugins/agy-orchestrator` when run via `npx`, `node_modules`, or `--copy`. From a persistent local git checkout, it creates a directory symlink (or Windows junction) instead.
3. Installs a managed `agy-orchestrator` CLI shim into `~/.gemini/antigravity/bin/` (`0755` on POSIX; both extensionless and `.cmd` on Windows) without overwriting any pre-existing unmanaged executable.

Antigravity discovers newly installed pure-skill plugins automatically from the next turn. If the Desktop UI Customizations page (`customization://agy-orchestrator`) has not refreshed its local directory cache yet, refresh the UI or restart the desktop app to view the plugin card.

### Add `~/.gemini/antigravity/bin` to `PATH` (or use `npx`)

To run `agy-orchestrator` directly in your shell without `npx`, add `~/.gemini/antigravity/bin` to `PATH`:

=== "macOS / Linux (Bash or Zsh)"
    ```bash
    # Add to ~/.bashrc or ~/.zshrc
    export PATH="$HOME/.gemini/antigravity/bin:$PATH"
    ```

=== "Windows (PowerShell)"
    ```powershell
    # Current session (idempotent)
    $bin = "$env:USERPROFILE\.gemini\antigravity\bin"
    $parts = @($env:Path -split ';' | Where-Object { $_.Trim() })
    if (@($parts | ForEach-Object { $_.TrimEnd('\') }) -notcontains $bin) {
      $env:Path = ($parts + $bin) -join ';'
    }

    # Persistent user PATH (idempotent, preserves REG_EXPAND_SZ)
    $bin = "$env:USERPROFILE\.gemini\antigravity\bin"
    $raw = '%USERPROFILE%\.gemini\antigravity\bin'
    $k = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey('Environment')
    try {
      $cur = [string]$k.GetValue('Path', '', [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)
      $parts = @($cur -split ';' | Where-Object { $_.Trim() })
      $norm = @($parts | ForEach-Object { $_.TrimEnd('\') })
      if ($norm -notcontains $bin -and $norm -notcontains $raw) {
        $k.SetValue('Path', (($parts + $raw) -join ';'), [Microsoft.Win32.RegistryValueKind]::ExpandString)
      }
    } finally {
      $k.Close()
    }
    ```

If you prefer not to edit `PATH`, run commands through `npx`:

```bash
npx --package=agy-orchestrator agy-orchestrator status
npx --package=agy-orchestrator agy-orchestrator uninstall
```

### Option 2: Local repository checkout

If you clone the repository locally, `setup` links `~/.gemini/config/plugins/agy-orchestrator` directly to your checkout (pass `--copy` to install a standalone copy instead):

```bash
git clone https://github.com/paragon-ux/Agy-Orchestrator.git
cd Agy-Orchestrator
npm run setup
```

You can also invoke the platform wrapper scripts directly:

=== "macOS / Linux (Bash)"
    ```bash
    ./install.sh
    ```

=== "Windows (PowerShell)"
    ```powershell
    .\install.ps1
    ```

### Archiving a pre-existing loose `/orchestrate` skill

!!! warning "Global skill shadowing"
    If you previously placed a standalone copy of `/orchestrate` at `~/.gemini/config/skills/orchestrate`, Antigravity's global skills folder can shadow or duplicate the plugin-bundled skill. `agy-orchestrator setup` leaves loose user skills untouched by default and reports them in `status`.

To archive that loose copy into `~/.gemini/config/backups/agy-orchestrator/loose-skill-orchestrate` (outside `skills/` so Antigravity does not double-scan it), pass `--retire-loose-skill`:

```bash
agy-orchestrator setup --retire-loose-skill
```

## Health auditing and read-only checks

Run `status` to verify the plugin link or copy, bundled skill and rubric files, CLI shim, `config.json` enablement state, and loose-skill shadow status:

```bash
agy-orchestrator status
# Machine-readable JSON:
agy-orchestrator status --json
```

`status` exits `0` when all plugin components are active and `1` when any component is missing, disabled, or out of sync:

```text
Checking Agy-Orchestrator installation status...

- Native Plugin (agy-orchestrator): ACTIVE (~/.gemini/config/plugins/agy-orchestrator [linked], v1.0.1)
- Bundled /orchestrate Skill & Review Rubric: VERIFIED
- CLI Shim (agy-orchestrator): INSTALLED (~/.gemini/antigravity/bin, on PATH)
- Plugin Enabled (config.json): ENABLED
- Loose Skill Shadow (~/.gemini/config/skills/orchestrate): NONE

Overall Status: HEALTHY & ACTIVE
```

To inspect an environment without writing any files or directories, run:

```bash
agy-orchestrator setup --check
```

## Clean uninstallation

Remove the `agy-orchestrator` plugin link or copy and managed CLI shim without touching `config.json`, other plugins, or unmanaged binaries:

```bash
agy-orchestrator uninstall

# Also restore a previously archived ~/.gemini/config/skills/orchestrate directory:
agy-orchestrator uninstall --restore-loose-skill

# Zero-PATH fallback via npx:
npx --package=agy-orchestrator agy-orchestrator uninstall
```

Reload Antigravity Desktop IDE (or open a new `agy` session) after uninstalling so the removed skill clears cleanly.
