# Review Rubric and Subagent Report Templates

Use these standards and templates for every Audit Gate (1+ reviewers) and for parallel read-only mappers (2+ subagents) whose outputs must be merged. Skip for 0-subagent runs, single-lookup mappers, browser subagents, and disjoint writers (whose hand-off fields are inlined in `SKILL.md`).

## Severity Rubric (Impact Only)

Classify findings strictly by impact. Do not prescribe deferral or triage priority (e.g., "fix if cheap", "optional"); the frontier planner or orchestrator owns triage.

- `Blocker`: Wrong wire, schema, hash, or CLI contract vs. binding spec; security or privacy breach (symlink escape, auth/isolation bypass, leaked paths or secrets); data loss or corruption; broken build or tests; silently deleted or weakened existing test assertions that mask contract or security failures.
- `High`: Missing required feature, flag, or error path; state mutations or external calls executed before input validation; TOCTOU/race or rollback flaw; broken user workflow or doc; missing tests on a critical path; unreproduced bug-fix symptom patches that leave the root cause active across callers; weakened non-trivial test assertions.
- `Medium`: Edge-case divergence, silent state/config overwrite or default fallthrough on empty or unknown inputs (elevate to `Blocker`/`High` when auth-, security-, or data-loss-relevant), duplicated core helper, hot-path waste (e.g., `Regex::new` inside a loop), dead code, or weak negative assertions.
- `Low`: Hygiene nits, minor copy or attribute consistency.

## Authority Tags (Required on Every Finding)

Tag each finding with its basis so the orchestrator can resolve spec vs. hardening conflicts without guessing:

- `Spec`: Violates a binding spec, oracle, or explicit brief requirement (`file:line` plus `spec:line`, `oracle:line`, or—when no standalone spec exists—verbatim brief requirement required).
- `Security`: Security, safety, or privacy defect that does not conflict with the spec.
- `Hardening`: Extra defense stricter than the binding spec (requires frontier sign-off before changing).
- `Hygiene`: Dead code, duplication, bloat, lint, or docs cleanliness.

## Quality Rules

- **One atomic issue per bullet**: Never bundle multiple bugs or severities under one item.
- **Proof or drop**: Cite exact `target:line` (plus `spec:line`, `oracle:line`, or verbatim brief requirement for `Spec` claims). Move unverified suspicions to `Unverified` or omit them.
- **Zero-finding `PASS` is valid**: Never invent `Low` nits to look thorough.
- **Check test blindspots and assertion integrity**: Inspect the passed-in diff (or run a scoped read-only `git -C <workspace> diff <base-or-HEAD> -- <test-paths>` when in Git) and verification record for deleted or loosened test assertions and, on bug fixes, missing before-fix failure reproduction; explicitly note behaviors in your assigned angle that passing tests did not exercise.
- **Stay inside your angle and read scope**: Start with the brief's primary files to inspect, expanding reads only along affected caller or import seams; do not wander across unrelated trees or report issues assigned to a sibling reviewer.
- **Give the implementer zero guesswork**: Include the metadata header (`Workspace` and, on Audit Gates, `Verdict` — write `"unknown"` if `Workspace` is not exposed; never fabricate values, and omit completion timestamps and session IDs already supplied by the host `[Message]` envelope; set `Verdict` to `PASS` when assigned scope has zero `Blocker`/`High` findings and zero `Spec`/`Security` violations even if optional `Medium`/`Low` `Hardening`/`Hygiene` notes are listed, `NEEDS FIXES` when `1+` `Blocker`/`High` findings or `Spec`/`Security` violations exist, or `BLOCKED` only when unable to complete the assigned audit scope). Give concrete blast radius (files, callers, cross-repo seams), regression risks + guard tests, and an `Est. LOC: +<add>/-<del>` line on every finding. `Planned fix total` under `## Footprint (LOC)` must equal the exact sum of `Est. LOC` across all listed findings (`+0/-0` if none). Flag bloat or thin coverage without inventing artificial LOC quotas.
- **Keep internal reviews untracked**: Never persist rubric reports, internal verdicts (`PASS`, `NEEDS FIXES`, `BLOCKED`), severity/authority tags (`Blocker`, `Spec`), or rubric metadata headers (`Verdict:`, `Workspace:`) into git-tracked repository docs, changelogs, or release notes.

## Templates

### Audit Gate

```markdown
Workspace: <repo/workspace root path>
Verdict: PASS | NEEDS FIXES | BLOCKED

## Findings
<!-- Omit if none. One atomic issue per bullet; omit empty severities. -->
- [Blocker|High|Medium|Low] [Spec|Security|Hardening|Hygiene] <Short title> (<file:line> [vs <spec:line | oracle:line | brief req>])
  - Problem: <concrete defect or failure mode>
  - Fix: <minimal concrete change>
  - Est. LOC: +<add>/-<del>

## Blast Radius
- Files / symbols affected by fixes: <exact paths and symbols, or "None">
- Downstream callers / cross-repo seams: <affected consumers, schemas, or "None">

## Regressions
- <existing behavior or passing test at risk from these fixes + command/test to re-run, or "None">

## Footprint (LOC)
- Observed scope: <files or src/tests LOC> | Signal: <proportional / bloat at file:line / thin coverage at area>
- Planned fix total: +<sum add>/-<sum del> (must equal sum of Est. LOC across Findings; +0/-0 if none)

## Test Blindspots
- <1-3 high-risk contract or security behaviors in your angle left unexercised by passing tests (no speculative edge-case padding), or "None">

## Checked Clean
- <1-3 terse lines of areas verified with no findings>

## Blocked / Ambiguities
<!-- Omit unless handing back -->
```

### Read-Only Mapper

```markdown
Workspace: <repo/workspace root path>

| Area | Spec ref | Current state | Action |
| --- | --- | --- | --- |
| <module/surface> | <spec file:line or brief req> | <present/partial/missing + ref> | <concrete work item> |
```
