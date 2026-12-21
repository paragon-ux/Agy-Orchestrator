# Workflow & Model Matrix

`/orchestrate` coordinates multi-step implementation, debugging, UI verification, and code review in Google Antigravity by matching model tiers to distinct roles and keeping coupled edits single-authored.

---

## Model selection handshake and Gemini 4 tiers

Before spawning its first subagent, `/orchestrate` checks whether subagent model preferences are already specified in your prompt or project instructions:

- **When unspecified**: Asks once concisely whether you prefer `inherit`, capability-tier aliases (`flash_lite`, `flash`, `pro`), or explicit named Gemini 4 models, recommending per-angle tiering (`flash_lite` or `flash` for mapping and mechanical/docs checks; `pro` or frontier for contract parity, security, and final sign-off). It asks which primary model is active only if neither your input nor host metadata has disclosed it.
- **When asked which primary model to select**: Recommends standalone `Gemini Neon` or `Gemini Carbon` over built-in `Orchestrator` mode on Pro, Ultra, and Team plans for multi-wave subagent work, avoiding intra-session prompt-cache swaps.
- **When the active primary model is native `Orchestrator`**: Recommends pairing fast worker tiers with an explicit standalone frontier model (`Gemini Neon (High)`/`(XHigh)` or `Gemini Carbon (High)`) for Step 4 and Step 6 sign-off rather than `inherit` (because `inherit` under an `Orchestrator` parent spawns a nested `Orchestrator` child whose file reads execute on its fast executor).
- **When you pin a uniform frontier or `XHigh` subagent model**: Obeys silently without pushback and folds mechanical, docs, and hygiene checks into substantive reviewers instead of spawning dedicated high-tier hygiene subagents.
- **Default fallback**: Uses `inherit` in unattended runs or when no preference is given, except `TypeName: "browser"`, which defaults to `Model: "flash"` unless overridden.

### Capability tiers and role mapping

| `Model` tier | Effective role | Best fit |
| :--- | :--- | :--- |
| `flash_lite` | Lightest / fastest scan tier | High-volume read-only file inventories, manifest and schema reading, docs hygiene, and checklist checks. |
| `flash` (or `Helium` / `Hydrogen High`) | Fast bounded worker | Read-only repo or spec mapping, live `browser` verification, single-angle audits (duplication, dead code, test coverage), and isolated edits under an explicit contract. |
| `pro` (or `Helium` / `Hydrogen XHigh`) | Deep fast executor | Larger disjoint package implementation with locked interfaces, nuanced parity checks, or top audit gate on Free and Plus plans where `Neon` and `Carbon` are unavailable. |
| `inherit` (standalone `Carbon` / `Neon`) or approved standalone frontier | Frontier planner & reviewer | Architecture decisions, seam arbitration, root-cause debugging, security boundary audits, and final holistic sign-off. |

Plan availability boundaries: Free, Google AI Plus, standard Pro Trial, and Starter Workspace accounts expose `Gemini Helium` and `Gemini Hydrogen` up to `XHigh`. On Gemini Enterprise, native `Orchestrator` locks to `Carbon (High)` paired with `Hydrogen (High)`, and `Orchestrator (Neon)` is unavailable.

---

## Six-step repeatable loop

`/orchestrate` defers reading `references/review-rubric.md` until a step actually spawns a rubric-governed read-only subagent (skipping rubric reads on zero-subagent bug fixes, writer-only steps, and `browser`-only steps). On multi-wave, hand-back, pivot, or `3+` merged-subagent tasks, the primary agent maintains a single-writer `<Artifact Directory Path>/scratch/checklist.md` tracking active requirements, subagent angles, locked seam invariants, and the flat Step 5 fix list.

### 1. Map (optional `TypeName: "research"`, `flash` / `flash_lite`)

For large unfamiliar codebases or multi-document specs, parallel read-only mappers inspect independent areas and return a compact table of current state and concrete actions before any file edits begin.

### 2. Implement (single author per cohesive unit)

The primary agent builds each cohesive crate, package, or shared-helper tree end to end without inventing unrequested options, hooks, or speculative abstractions. On bug fixes, the author captures failing-before-fix reproduction output (or a minimal causal trace) before modifying production code.

Parallel `TypeName: "self"` writers run only across genuinely disjoint repositories or packages whose shared baseline state is already visible in `Workspace: "branch"` or `"share"`. Every writer brief below the frontier tier sets **four mechanical `HAND-BACK` triggers**:

1. Needing any file edit or public signature/schema change outside assigned owned paths.
2. Hitting two consecutive non-zero exit codes on the same build, lint, typecheck, or test command.
3. Needing to delete, skip, or weaken an existing test assertion not explicitly authorized in the brief.
4. Encountering an unspecified input or error branch with more than one contract-visible outcome.

On `HAND-BACK`, the coordinator inspects working-tree diffs and child transcript diagnostics, resolves the seam, and either resumes the warm subagent `conversationId` via `send_message`, escalates one model tier (`flash` -> `pro` -> standalone frontier), or completes the coupled edit directly.

### 3. Verify locally (unit owner)

The unit owner runs formatting, lint, focused tests, and the unit's full test suite until green, confirming failing-before-fix to passing-after-fix output and zero leftover debug instrumentation on bug fixes. Verified `branch` or `share` writer diffs are integrated into the primary workspace before Step 4.

### 4. Audit Gate (`1 to N` read-only `TypeName: "research"` reviewers)

Reviewer count scales to the inspected scope across both implementation gates and standalone audits:

- **Compact scopes (`<= ~2,500` inspected LOC across `<= ~15` files)**: Defaults to **1** high-tier `Security + Contract/Parity` reviewer (plus `+1` `flash_lite` or `flash` mechanical/docs check only when relevant and cheap tiers are active; folded into `1` reviewer under a uniform frontier or `XHigh` user pin).
- **Larger scopes**: Fans out across disjoint subsystems or distinct specialist angles scoped to each angle's relevant files, with explicit 1-line angle boundaries so siblings do not duplicate work.

Reviewers never write temporary diff files into the workspace or read `<parent-id>/scratch/`. Small diffs are inlined, or `research` reviewers run read-only `git -C <workspace> diff <base-or-HEAD> -- <angle-paths>` directly (limiting diffs to `<test-paths>` for assertion-integrity checks during full-file release audits, and inspecting touched file/line ranges directly in non-Git workspaces).

### 5. Triage, remediate, and checkpoint (frontier planner)

When a parallel reviewer finishes while sibling reviewers in the same gate wave are still running and no seam relay is needed, the coordinator yields immediately with **zero tool calls (Pure Yield)** so mid-wave `update_steps` or checklist edits do not burn an extra full-context inference turn.

Once the full gate wave lands (calling `enter_plan_mode` first if running under native `Orchestrator` mode so the frontier planner owns triage), the coordinator:

1. Merges reports, deduplicates overlaps, drops items superseded by any mid-flight user pivot, and triages optional hardening or hygiene notes even when a report requires no blocking fixes.
2. Defers cosmetic low-impact hygiene churn outside touched lines when minimal or surgical diffs are expected, resolves specification vs. hardening conflicts, and checks cross-fix interactions on shared data paths.
3. Applies accepted fixes with targeted regression assertions for behavioral changes, compares Step 5's non-test remediation diff delta against accepted findings' `Est. LOC` sum to catch runaway edits, re-runs verification, and commits or checkpoints when requested without writing internal review verdicts into tracked repository docs.

### 6. Final holistic sign-off (`1 to N` `TypeName: "research"` reviewers)

On multi-unit tasks, a final scope-sized read-only check verifies deliverables, manifests, checklist completeness, and write boundaries before completion.

---

## Audit Gate review rubric

`skills/orchestrate/references/review-rubric.md` standardizes cold-context review reports so reviewers report impact and authority with `file:line` evidence while leaving deferral decisions to the frontier coordinator:

- **Impact severities**:
  - **Critical contract or security failure**: Specification wire/schema/CLI mismatch, symlink or path-containment escape, authentication or isolation bypass, data loss or corruption, broken build/tests, or silently weakened test assertions.
  - **High-impact defect**: Missing required feature/flag/error path, state mutations or external calls executed before input validation, race/rollback flaw, missing critical-path tests, or unreproduced symptom patches.
  - **Medium-impact defect**: Edge-case divergence, silent state/config overwrite or default fallthrough on empty or unknown inputs, duplicated core helpers, hot-path waste, dead code, or weak negative assertions.
  - **Low-impact note**: Minor copy, attribute, or hygiene consistency.
- **Authority tags**: Every finding carries a tag distinguishing binding specification or brief requirements, non-conflicting security defects, extra-spec hardening proposals (requiring frontier sign-off before changing), and code/docs hygiene.
- **Remediation bounds**: Every finding includes `Est. LOC: +<add>/-<del>`, and `Planned fix total` equals the exact sum across findings so Step 5 can verify remediation diff size mechanically. Host `[Message]` timestamps and sender IDs are not duplicated inside child templates, saving shell `date` round-trips.
