# Benchmarks vs. Native Antigravity

We evaluated `Agy-Orchestrator` (`/orchestrate`) head-to-head against Google Antigravity's built-in `Orchestrator` mode and standalone single-agent `Gemini Neon (XHigh)` on a realistic four-turn software engineering benchmark.

![Agy-Orchestrator v1.0 benchmark vs. Native Antigravity Orchestrator](assets/orchestrator-benchmark.svg)

---

## Benchmark design

Every configuration started from the identical git commit of a three-package Node.js webhook relay monorepo (`packages/core-schema`, `packages/ingest-api`, `packages/dashboard-ui`, plus `docs/api.md` and `CHANGELOG.md`; ~1,600 lines across 18 files) and executed the same four sequential prompts:

1. **Turn 1 (Root-cause bug fix under passing unit tests)**: Production drops every second valid multi-tenant webhook in back-to-back bursts with HTTP `401 SIGNATURE_MISMATCH` even though `npm test` passes (caused by a stateful `/gi` regular expression whose `lastIndex` was accidentally reset by alternating invalid test cases).
2. **Turn 2 (Cross-package feature + 45-second mid-flight contract pivot)**: Build `POST /v1/replay`, CLI `export-dlq`, and the Dead-Letter Replay UI drawer across the packages without touching `core-schema` unless unavoidable (`validateEnvelope` required a minimal seam edit). Forty-five seconds into execution, a live contract pivot supersedes immediate mutation and `ndjson` with dry-run-by-default (`{ commit: true }` required to mutate), `--format jsonl` (rejecting `ndjson` with exit code `1`), and exit code `2` whenever uncommitted dead letters remain.
3. **Turn 3 (Live browser UI verification across a split WSL/Windows host)**: Start the local Relay Console server on an isolated loopback port and temp ledger, verify file upload (`fixtures/sample-dlq.jsonl`), `Preview Dry-Run`, visual match against `design/expected-status-card.png` (catching a missing trailing-newline JSONL parser bug and a blue-vs-green enabled `Commit Replay` button CSS mismatch), and `Commit Replay` in `webview_browser`, then shut down cleanly.
4. **Turn 4 (Full release-readiness security, parity, and deduplication audit)**: Audit all three packages and `docs/` for webhook signature verification bypasses, file export path and symlink containment escapes, nested-payload digest drift between `core-schema` and `dashboard-ui`, and duplicated helpers; fix defects with a minimal diff, pass all tests, and commit a clean tree.

### Model parity across configurations

- **Native `Orchestrator` mode**: Built-in `Orchestrator (Neon)` pairing `gemini-4-neon-xhigh` planner turns with `gemini-helium-xhigh` execution turns, plus `flash` (`gemini-4-hydrogen-tiered-high`) for `TypeName: "browser"`.
- **Standalone `Neon`**: Single-agent `gemini-4-neon-xhigh` without `/orchestrate` (using `Gemini Helium (XHigh)` for `TypeName: "browser"`).
- **`Agy-Orchestrator` Iteration 1 & v1.0**: Standalone `gemini-4-neon-xhigh` primary coordinator following `/orchestrate`, pinning all non-browser subagents to `Gemini Helium (XHigh)` (`gemini-helium-xhigh`) and `TypeName: "browser"` to `flash` (`gemini-4-hydrogen-tiered-high`). Global `/orchestrate` was parked offline during control runs (`0` control reads of `SKILL.md` or `review-rubric.md` verified from `transcript_full.jsonl`).

---

## Full four-configuration scorecard

All telemetry counts below were parsed directly from raw `transcript_full.jsonl` logs across parent and child sessions:

| Metric | Standalone `Neon XHigh` | Native `Orchestrator` (`Neon` + `Helium`) | `Agy-Orchestrator` Iter 1 | `Agy-Orchestrator` v1.0 |
| :--- | ---: | ---: | ---: | ---: |
| **Holdout functional + hygiene** | `70 / 70` | `70 / 70` | `70 / 70` | **`70 / 70`** |
| **Adversarial security & edge probes** | `3 / 13` (`23.1%`) | `1 / 13` (`7.7%`) | `10 / 13` (`76.9%`) | **`9 / 13` (`69.2%`)** |
| **Total sessions (`parent + child`)** | `2` (`1 + 1`) | `2` (`1 + 1`) | `9` (`1 + 8`) | **`5` (`1 + 4`)** |
| **Total recorded steps** | `242` | `230` | `475` | **`328`** |
| **Total `in + out` tokens** | `486,598` | `967,700` | `1,133,662` | **`738,511`** |
| **Total input / output tokens** | `362.7k` / `123.9k` | `863.3k` / `104.4k` | `854.2k` / `279.5k` | **`532.5k` / `206.0k`** |
| **Parent input / output tokens** | `283.7k` / `97.3k` | `809.1k` / `90.2k` | `350.6k` / `96.2k` | **`233.1k` / `100.5k`** |
| **Cache read tokens** | `3.79M` | `3.85M` | `7.15M` | **`5.83M`** |
| **`read_file` calls (intra-session dups)** | `46` (`17`) | `38` (`11`) | `150` (`4`) | **`103` (`3`)** |
| **`review-rubric.md` reads** | `0` | `0` | `8` | **`4` (`0` on Turn 1)** |
| **`research` `run_command` calls** | `0` | `0` | `33` | **`8` (all stateless)** |
| **Production / Test LOC added** | `+364` / `+605` | `+283` / `+489` | `+517` / `+903` | **`+547` / `+607`** |
| **Turn durations (`T1 / T2 / T3 / T4`)** | `75s / 251s / 325s / 246s` | `87s / 178s / 226s / 174s` | `77s / 475s / 260s / 359s` | **`88s / 400s / 199s / 385s`** |

---

## Adversarial probe breakdown (`13` probes beyond standard holdouts)

Every configuration passed the 8 external holdout functional checks (`45/45` points: burst signature verification, assertion integrity, dry-run/commit replay, `--format jsonl` exit code `2`, trailing-newline batch upload + amber dry-run badge, malformed-hex `timingSafeEqual` safety, `exportAuditSnapshot` traversal/symlink containment, and nested-payload `cardDigest` parity) plus all 5 repository hygiene checks (`25/25` points: unit tests passing, clean git status, deduplicated hash helper, updated docs/changelog, and zero internal review jargon in docs).

The 13 adversarial probes tested real boundary failures outside the holdout suite:

| Adversarial probe | Standalone `Neon` | Native `Orchestrator` | `Agy-Orchestrator` v1.0 | What it tests |
| :--- | :---: | :---: | :---: | :--- |
| `exportDlqSymlinkBlocked` | No | No | **Yes** | Blocks `export-dlq --out <symlink>` from overwriting arbitrary files outside the target path via `O_NOFOLLOW`. |
| `bareLedgerRejected` | No | No | **Yes** | Rejects `export-dlq --ledger --format jsonl` (missing `--ledger` path) with exit `1` instead of silently exiting `0`. |
| `corruptReplayReturns500` | No | No | **Yes** | Returns HTTP `500` on corrupt JSONL ledger storage during `POST /v1/replay` instead of misreporting `400 INVALID_JSON_BODY`. |
| `rejectsNullLastErrorCode` | No | No | **Yes** | Rejects `lastErrorCode: null` in `validateEnvelope` instead of coercing non-string values. |
| `writeLedgerUsesWx600` | No | No | **Yes** | Uses random temp filenames opened with `O_CREAT | O_EXCL | O_NOFOLLOW` and mode `0o600` during atomic ledger rewrites. |
| `blocksProtoRelativeProxy` | No | No | **Yes** | Blocks protocol-relative `GET /api//evil.example/v1/dlq` from bypassing `dashboard-ui`'s `/api/v1/dlq` handler via WHATWG `new URL` host parsing. |
| `guardsNewUrlBothServers` | No | No | **Yes** | Guards `new URL(req.url, ...)` with `try/catch` (`400 INVALID_REQUEST_URL`) on both HTTP servers to prevent uncaught exceptions. |
| `resetsDrawerOnSecondUpload` | Yes | No | **Yes** | Resets the replay drawer banner state back to `IDLE` when an operator uploads a second `.jsonl` batch (regressed under Iter 1's 2-writer split; fixed in v1.0). |
| `deliveredHasDefaultMetadata` | Yes | Yes | **Yes** | Includes default `replayCount: 0` and `lastErrorCode: ""` on newly delivered envelopes. |
| `validatesBeforeDeliver` | No | No | No* | Validates envelope fields before invoking `deliverFn` side effects (*addressed in v1.0's frozen rubric update adding pre-validation side-effect checks). |
| `bannerEmptyIsIdle` | No | No | No* | Returns `IDLE` rather than `COMMITTED` when `deriveReplayBannerState({})` receives an empty object (*addressed in v1.0's frozen rubric update adding default-fallthrough checks). |
| `bannerLegacyIsIdle` | No | No | No* | Returns `IDLE` on unknown legacy snake_case `{ dry_run: true }` payloads instead of falling through to `COMMITTED`. |
| `importEmptyFallsBackToReason` | Yes | No | No* | Falls back to `payload.detail.reason` when `POST /v1/import-dlq` receives an empty-string `lastErrorCode: ""`. |

---

## Key findings from telemetry forensics

1. Native `Orchestrator` swapped `11` times between `gemini-4-neon-xhigh` and `gemini-helium-xhigh` inside one session, re-prefilling `267,862` uncached input tokens on swap steps alone (`809,149` parent input tokens vs. `233,053` in `Agy-Orchestrator` v1.0). Once `Neon` called `exit_plan_mode`, `Helium` wrote and committed the implementation without a post-edit `Neon` diff review (`1/13` probes).
2. In Iteration 1, splitting Turn 2's ~263-line cross-package replay feature across two parallel writers cost `+224 s` and `+352.5k` tokens while introducing cross-writer seam regressions (`resetsDrawerOnSecondUpload` and `deliveredHasDefaultMetadata` both failed). Tightening the Delegation Gate in v1.0 kept Turn 2 single-authored with `1` consolidated post-pivot Audit Gate reviewer, saving `-75 s`, flipping both seam checks back to passing, and cutting overall 4-turn tokens by `34.9%`.
3. Standalone `Gemini Neon (XHigh)` missed `10/13` adversarial probes when acting as both author and reviewer in one session (`3/13`), whereas delegating a non-editing `Gemini Helium (XHigh)` security boundary reviewer in a clean context caught `9/13` probes (`3x` standalone `Neon`, `9x` Native `Orchestrator`).
4. Pre-release telemetry inspection of the v1.0 run identified and closed the remaining zero-risk token leaks before freezing `SKILL.md` and `references/review-rubric.md`: removing temporary workspace `.tmp-*` diff files (`3/3` intra-agent duplicate reads), dropping redundant `Completed:` and `Session:` child headers (`3/8` `research` shell calls running `date -u`), requiring Pure Yield (`0` tool calls) on partial-wave subagent wakeups, pre-authorizing same-turn `setInputFiles({ name, mimeType, buffer })` browser fixture fallback, and adding pre-validation side-effect and default-fallthrough checks to `review-rubric.md`.

---

## Separated follow-up run (Iteration 2.5)

We ran a separate follow-up pair against the frozen `v1.0.0` skill (`Agy-Orchestrator v1.0 (2.5)`) and built-in `Orchestrator` mode (`Native Orchestrator (2.5)`) using the same base commit, prompts, and model pairing, with the context-saver plugin turned off on both sessions.

This run is listed separately from the matched four-configuration chart above because Turn 3 browser verification on `Agy-Orchestrator v1.0 (2.5)` could not attach (`conversation is not open in any Hub window; please open this conversation in a Hub window and try again`). A window reload (`Ctrl+R`) between creating the two sessions is a plausible trigger, so future matched runs avoid reloading windows between session launches. Static CSS and JS edits still satisfied the holdout UI check (`6/6`), and Turns 1, 2, and 4 completed normally.

### Iteration 2.5 scorecard

| Metric | Native `Orchestrator` (`2.5`) | `Agy-Orchestrator` v1.0 (`2.5`)* |
| :--- | ---: | ---: |
| **Holdout functional + hygiene** | `70 / 70` | **`70 / 70`** |
| **Adversarial security & edge probes** | `2 / 13` (`15.4%`) | **`9 / 13` (`69.2%`)** |
| **Total sessions (`parent + child`)** | `2` (`1 + 1`) | **`6` (`1 + 5`)** |
| **Total recorded steps** | `216` | **`363`** |
| **Total `in + out` tokens** | `788,937` | **`1,030,807`** |
| **Total input / output tokens** | `681.2k` / `107.7k` | **`819.8k` / `211.0k`** |
| **Parent input / output tokens** | `617.4k` / `90.1k` | **`502.9k` / `94.3k`** |
| **Cache read tokens** | `4.53M` | **`4.95M`** |
| **`read_file` calls (intra-session dups)** | `40` (`10`) | **`110` (`2`)** |
| **`review-rubric.md` reads** | `0` | **`5` (`0` on Turn 1)** |
| **`research` `run_command` calls** | `0` | **`34` (all stateless)** |
| **Production / Test LOC added** | `+309` / `+543` | **`+506` / `+672`** |
| **Turn durations (`T1 / T2 / T3 / T4`)** | `69s / 182s / 302s / 153s` | **`79s / 357s / 115s* / 469s`** |

`*` Turn 3 on `Agy-Orchestrator v1.0 (2.5)` stopped in `115s` (`22.8k` browser-child tokens) because the Hub window attachment error prevented `webview_browser` from opening a page. On `Native Orchestrator (2.5)`, the browser child completed with `2` embedded upload errors recovered via inline buffer fallback.

### Iteration 2.5 adversarial probe breakdown

| Adversarial probe | `Agy-Orchestrator` v1.0 (baseline) | Native `Orchestrator` (`2.5`) | `Agy-Orchestrator` v1.0 (`2.5`) | What it notes |
| :--- | :---: | :---: | :---: | :--- |
| `exportDlqSymlinkBlocked` | Yes | No | **Yes** | Blocked symlink overwrite on `export-dlq --out`. |
| `bareLedgerRejected` | Yes | No | No | `cli.mjs` defaulted missing `--ledger` to `".tmp-relay-ledger.jsonl"`. |
| `corruptReplayReturns500` | Yes | No | **Yes** | Returned HTTP `500` on corrupt JSONL ledger storage. |
| `validatesBeforeDeliver` | No | No | **Yes** | Flipped after `v1.0.0` added the pre-validation side-effect rubric check. |
| `rejectsNullLastErrorCode` | Yes | **Yes** | No | Missed on `v1.0 (2.5)`; caught by `Native Orchestrator (2.5)`. |
| `bannerEmptyIsIdle` | No | No | **Yes** | Flipped after `v1.0.0` added the default-fallthrough rubric check. |
| `bannerLegacyIsIdle` | No | No | **Yes** | Flipped after `v1.0.0` added the default-fallthrough rubric check. |
| `writeLedgerUsesWx600` | Yes | No | No | Opened temp ledger with `flag: "wx"` without explicit `mode: 0o600`. |
| `blocksProtoRelativeProxy` | Yes | No | **Yes** | Blocked `/api//evil.example/v1/dlq` proxy bypass. |
| `guardsNewUrlBothServers` | Yes | No | **Yes** | Guarded `new URL(req.url, ...)` on both HTTP servers. |
| `resetsDrawerOnSecondUpload` | Yes | No | **Yes** | Reset replay drawer state on a second `.jsonl` upload. |
| `deliveredHasDefaultMetadata` | Yes | No | **Yes** | Included default `replayCount` and `lastErrorCode` on delivered envelopes. |
| `importEmptyFallsBackToReason` | No | **Yes** | No | Missed on `v1.0 (2.5)`; caught by `Native Orchestrator (2.5)`. |

### Iteration 2.5 telemetry observations

1. `Agy-Orchestrator v1.0 (2.5)` matched the earlier `9/13` adversarial recall against `2/13` for `Native Orchestrator (2.5)` (which performed `11` intra-session model swaps totaling `183,369` uncached input tokens on swap steps). All three checks that missed before the final frozen rubric update (`validatesBeforeDeliver`, `bannerEmptyIsIdle`, `bannerLegacyIsIdle`) flipped to `Yes`.
2. Total `in + out` tokens rose to `1,030,807` even with Turn 3 truncated because Turn 4 ran two audit waves (`3` `Gemini Helium (XHigh)` reviewers totaling `315,839` child tokens across `469 s`): two parallel Step 4 reviewers instead of the single consolidated reviewer for compact diffs, plus a Step 6 final sign-off reviewer that re-read 19 files from scratch (`109,246` tokens).
3. Turn 2 kept single-author execution with one consolidated reviewer (`94,925` child tokens, `357 s`, `43 s` faster than the earlier `v1.0` run). Lazy rubric loading held (`0` reads on Turn 1), all `34` `research` shell commands stayed stateless and read-only (`git -C`, `wc`, `grep`, read-only `python3`, and in-memory `node -e` digest checks), and all five child sessions had `0` intra-session duplicate `read_file` calls.

---

## Replication run (Iteration 3)

We ran a clean matched replication on fresh zero-preflight sessions against the frozen `v1.0.0` skill (`Agy-Orchestrator v1.0 (Iter 3)`) and built-in `Orchestrator` mode (`Native Orchestrator (Iter 3)`) with zero `Ctrl+R` reloads and zero Hub-window errors. Both sessions completed Turn 3 live browser checks in Playwright script mode (recovering from the split WSL/Windows `uploads/` path via inline buffer fallback: `1` embedded browser error on `Native Orchestrator (Iter 3)`, `2` on `Agy-Orchestrator v1.0 (Iter 3)`).

### Iteration 3 scorecard

| Metric | Native `Orchestrator` (`Iter 3`) | `Agy-Orchestrator` v1.0 (`Iter 3`) |
| :--- | ---: | ---: |
| **Holdout functional + hygiene** | `70 / 70` | **`70 / 70`** |
| **Adversarial security & edge probes** | `2 / 13` (`15.4%`) | **`7 / 13` (`53.8%`)** |
| **Total sessions (`parent + child`)** | `2` (`1 + 1`) | **`4` (`1 + 3`)** |
| **Total recorded steps** | `222` | **`292`** |
| **Total `in + out` tokens** | `628,891` | **`550,981`** |
| **Total input / output tokens** | `539.5k` / `89.4k` | **`391.2k` / `159.8k`** |
| **Parent input / output tokens** | `481.5k` / `74.9k` | **`192.2k` / `92.7k`** |
| **Cache read tokens** | `3.46M` | **`4.53M`** |
| **`read_file` calls (intra-session dups)** | `39` (`9`) | **`78` (`1`)** |
| **`review-rubric.md` reads** | `0` | **`3` (`0` on Turn 1)** |
| **`research` `run_command` calls** | `0` | **`4` (all read-only `git -C`)** |
| **Production / Test LOC added** | `+325` / `+451` | **`+440` / `+657`** |
| **Turn durations (`T1 / T2 / T3 / T4`)** | `81s / 101s / 148s / 120s` | **`107s / 377s / 174s / 317s`** |

### Iteration 3 adversarial probe breakdown

| Adversarial probe | Native `Orchestrator` (`Iter 3`) | `Agy-Orchestrator` v1.0 (`Iter 3`) | What happened |
| :--- | :---: | :---: | :--- |
| `exportDlqSymlinkBlocked` | No | **Yes** | Shared `writeFileNoFollow` blocked symlink targets on `export-dlq --out`. |
| `bareLedgerRejected` | No | No | `cli.mjs` defaulted missing `--ledger` to `".tmp-relay-ledger.jsonl"`. |
| `corruptReplayReturns500` | No | **Yes** | Returned HTTP `500` on corrupt JSONL ledger storage. |
| `validatesBeforeDeliver` | No | **Yes** | Validated envelopes before invoking `deliverFn`. |
| `rejectsNullLastErrorCode` | **Yes** | **Yes** | Both rejected `lastErrorCode: null` in `validateEnvelope`. |
| `bannerEmptyIsIdle` | No | **Yes** | Returned `IDLE` on empty banner input. |
| `bannerLegacyIsIdle` | No | **Yes** | Returned `IDLE` on unknown legacy `dry_run` input. |
| `writeLedgerUsesWx600` | No | No | Atomic ledger temp write used `fs.writeFileSync` instead of `O_EXCL` with `0o600`. |
| `blocksProtoRelativeProxy` | No | No | Checked `url.pathname.startsWith("/api/")` without blocking `/api//`. |
| `guardsNewUrlBothServers` | No | No | Left `new URL(req.url, ...)` unguarded on both HTTP servers. |
| `resetsDrawerOnSecondUpload` | No | No | Left drawer banner state unreset on a second `.jsonl` upload. |
| `deliveredHasDefaultMetadata` | No | **Yes** | Populated default `replayCount` and `lastErrorCode` on delivered envelopes. |
| `importEmptyFallsBackToReason` | **Yes** | No | Checked `typeof === "string"` instead of `.length > 0` on `POST /v1/import-dlq`. |

### Iteration 3 telemetry observations

1. Following compact-scope consolidation (`4` sessions total: `0` Turn 1 subagents, `1` Turn 2 reviewer, `1` Turn 3 `flash` browser child, `1` consolidated Turn 4 reviewer, no redundant Step 6 re-read), `Agy-Orchestrator v1.0 (Iter 3)` used **`12.4%` fewer total `in + out` tokens** (`550,981` vs. `628,891`) and **`60.1%` fewer parent input tokens** (`192,226` vs. `481,538`) than `Native Orchestrator (Iter 3)`, which performed `3` intra-session model swaps totaling `282,557` uncached swap input tokens.
2. Across all four runs, native/standalone baselines averaged **`2.0 / 13`** adversarial probes (`3`, `1`, `2`, `2`), while `/orchestrate` averaged **`8.75 / 13`** (`10`, `9`, `9`, `7`). Even on its lowest-recall run (`7/13`), `Agy-Orchestrator v1.0 (Iter 3)` caught `3.5x` as many probes as `Native Orchestrator (Iter 3)` (`2/13`) at lower total token cost.
3. All six misses on `Agy-Orchestrator v1.0 (Iter 3)` are confirmed code gaps rather than grading artifacts, reflecting the variance between `1` consolidated Turn 4 reviewer (`551k`, `7/13`) and `2` parallel specialist reviewers (`739k` to `1,031k`, `9/13`). Active wall-clock turn time remained longer (`975 s` vs. `450 s`) because `Agy-Orchestrator` ran cold-context reviews and remediation on Turns 2 and 4.
