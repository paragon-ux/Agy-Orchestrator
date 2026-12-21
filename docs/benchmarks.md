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
