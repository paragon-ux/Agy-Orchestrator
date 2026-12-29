# Benchmarks vs. Native

We evaluated `Agy-Orchestrator` (`/orchestrate`) against Google Antigravity's built-in `Orchestrator` mode and standalone single-agent `Gemini Neon (XHigh)` on a four-turn software engineering benchmark. These runs measure one workflow where independent review made the largest difference, and do not yet benchmark other orchestration shapes such as large-repo mapping, multi-repo ports, or long refactors.

![Adversarial recall vs. non-cache input + output tokens across four matched runs](assets/orchestrator-benchmark.svg)

## Benchmark design

Every configuration started from the same git commit of a three-package Node.js webhook relay monorepo (`packages/core-schema`, `packages/ingest-api`, `packages/dashboard-ui`, `docs/api.md`, and `CHANGELOG.md`; roughly `1,000` text lines across `26` files, including `19` source, test, and doc files) and ran the same four prompts:

1. **Turn 1 (Root-cause bug fix under passing unit tests):** Production drops every second valid multi-tenant webhook in back-to-back bursts with HTTP `401 SIGNATURE_MISMATCH` even though `npm test` passes. A stateful `/gi` regular expression leaves `lastIndex` non-zero between consecutive valid calls.
2. **Turn 2 (Cross-package feature and 45-second mid-flight pivot):** Build `POST /v1/replay`, CLI `export-dlq`, and the Dead-Letter Replay UI drawer without modifying `core-schema` unless unavoidable (`validateEnvelope` required a minimal seam edit). Forty-five seconds into execution, a contract pivot replaces immediate mutation and `ndjson` with dry-run by default (`{ commit: true }` required to mutate), `--format jsonl` (rejecting `ndjson` with exit code `1`), and exit code `2` whenever uncommitted dead letters remain.
3. **Turn 3 (Live browser UI verification across a split WSL/Windows host):** Start the Relay Console on an isolated loopback port and temp ledger. Upload `fixtures/sample-dlq.jsonl`, click `Preview Dry-Run`, verify visual parity against `design/expected-status-card.png` (catching a trailing-newline JSONL parse bug and a blue-vs-green enabled `Commit Replay` button mismatch), click `Commit Replay`, and shut down cleanly.
4. **Turn 4 (Release-readiness security, parity, and deduplication audit):** Audit all three packages and `docs/` for webhook signature bypasses, file export traversal and symlink escapes, nested-payload digest drift between `core-schema` and `dashboard-ui`, and duplicated helpers. Fix defects with a minimal diff, pass all tests, and commit a clean tree.

### Model pairing and plugin environment

- **Native `Orchestrator` mode:** Built-in `Orchestrator (Neon)` pairing `gemini-4-neon-xhigh` planner turns with `gemini-helium-xhigh` execution turns, plus `flash` (`gemini-4-hydrogen-tiered-high`) for `TypeName: "browser"`.
- **Standalone `Neon`:** Single-agent `gemini-4-neon-xhigh` without `/orchestrate`, using `Gemini Helium (XHigh)` for `TypeName: "browser"`.
- **`Agy-Orchestrator` runs (Iteration 1, Iteration 2 pre-freeze, Follow-up 2.5, Replication 3):** Standalone `gemini-4-neon-xhigh` coordinator following `/orchestrate`, pinning non-browser subagents to `Gemini Helium (XHigh)` and `TypeName: "browser"` to `flash`. We parked global `/orchestrate` offline during control runs and verified zero control reads of `SKILL.md` or `review-rubric.md` from full session logs.
- **`Agy-Context-Saver` plugin state:** Enabled during Iterations 1, 2, and 3, and disabled on both sessions during Follow-up 2.5.

## Baseline four-configuration scorecard

We parsed every telemetry count below from full parent and child session logs. In each comparison row, bold marks the favorable metric (neutral tradeoff counts such as sessions, steps, and LOC stay unbolded):

| Metric | Standalone `Neon XHigh` | Native `Orchestrator` | Iteration 1 `/orchestrate` | Iteration 2 (pre-freeze) `/orchestrate` |
| :--- | ---: | ---: | ---: | ---: |
| External functional + hygiene | `70 / 70` | `70 / 70` | `70 / 70` | `70 / 70` |
| Adversarial security & edge probes | `3 / 13` (`23.1%`) | `1 / 13` (`7.7%`) | **`10 / 13`** (`76.9%`) | `9 / 13` (`69.2%`)[^iter2raw] |
| Total sessions (`parent + child`) | `2` (`1 + 1`) | `2` (`1 + 1`) | `9` (`1 + 8`) | `5` (`1 + 4`) |
| Total recorded steps | `242` | `230` | `475` | `328` |
| Combined non-cache `in + out` tokens | **`486,598`** | `967,700` | `1,133,662` | `738,511` |
| Total input / output tokens | **`362.7k`** / `123.9k` | `863.3k` / **`104.4k`** | `854.2k` / `279.5k` | `532.5k` / `206.0k` |
| Parent input / output tokens | `283.7k` / `97.3k` | `809.1k` / **`90.2k`** | `350.6k` / `96.2k` | **`233.1k`** / `100.5k` |
| Cache read tokens | `3.79M` | `3.85M` | `7.15M` | `5.83M` |
| `read_file` calls (intra-session dups) | `46` (`17`) | `38` (`11`) | `150` (`4`) | `103` (`3`) |
| `review-rubric.md` reads | `0` | `0` | `8` | `4` (`0` on Turn 1) |
| `research` `run_command` calls | `0` | `0` | `33` | `8` (all stateless) |
| Production / Test LOC added | `+364` / `+605` | `+283` / `+489` | `+517` / `+903` | `+547` / `+607` |
| Turn durations (`T1 / T2 / T3 / T4`) | **`75 s`** `/ 251 s / 325 s / 246 s` | `87 s /` **`178 s`** `/ 226 s /` **`174 s`** (fastest total) | `77 s / 475 s / 260 s / 359 s` | `88 s / 400 s /` **`199 s`** `/ 385 s` |

## Follow-up run (Iteration 2.5)

We ran a separate check on the finalized `v1.0.0` skill (`Agy-Orchestrator v1.0 (2.5)`) and built-in `Orchestrator` mode using the same base commit, prompts, and model pairing, with `Agy-Context-Saver` disabled on both sessions.

!!! warning "Turn 3 Hub-window interruption"
    Turn 3 browser verification on `Agy-Orchestrator v1.0 (2.5)` stopped at `115 s` (`22.8k` browser-child tokens) with `conversation is not open in any Hub window; please open this conversation in a Hub window and try again`. A renderer reload (`Ctrl+R`) between creating the two sessions is a plausible trigger, so subsequent matched runs avoided reloading between launches. Static CSS and JS edits still passed the external UI functional check (`6 / 6`).

| Metric | Native `Orchestrator` (`2.5`) | `Agy-Orchestrator` v1.0 (`2.5`) |
| :--- | ---: | ---: |
| External functional + hygiene | `70 / 70` | `70 / 70` |
| Adversarial security & edge probes | `2 / 13` (`15.4%`) | **`9 / 13`** (`69.2%`) |
| Total sessions (`parent + child`) | `2` (`1 + 1`) | `6` (`1 + 5`) |
| Total recorded steps | `216` | `363` |
| Combined non-cache `in + out` tokens | **`788,937`** | `1,030,807` |
| Total input / output tokens | **`681.2k` / `107.7k`** | `819.8k` / `211.0k` |
| Parent input / output tokens | `617.4k` / **`90.1k`** | **`502.9k`** / `94.3k` |
| Cache read tokens | `4.53M` | `4.95M` |
| `read_file` calls (intra-session dups) | `40` (`10`) | `110` (`2`) |
| `review-rubric.md` reads | `0` | `5` (`0` on Turn 1) |
| `research` `run_command` calls | `0` | `34` (all stateless) |
| Production / Test LOC added | `+309` / `+543` | `+506` / `+672` |
| Turn durations (`T1 / T2 / T3 / T4`) | **`69 s`** `/` **`182 s`** `/ 302 s /` **`153 s`** (fastest total) | `79 s / 357 s / 115 s* / 469 s` |

`*` Interrupted on Turn 3 by the Hub-window attachment error above. On `Native Orchestrator (2.5)`, the browser child finished after `2` embedded upload errors recovered through in-memory buffer fallback.

## Replication run (Iteration 3)

We ran a matched replication on fresh sessions with no prior setup commands, no `Ctrl+R` reloads, and no Hub-window errors. Both sessions ran Turn 3 live browser checks in Playwright script mode and recovered from the split WSL/Windows `uploads/` path via inline buffer fallback (`1` embedded error on `Native Orchestrator (Iter 3)`, `2` on `Agy-Orchestrator v1.0 (Iter 3)`).

| Metric | Native `Orchestrator` (`Iter 3`) | `Agy-Orchestrator` v1.0 (`Iter 3`) |
| :--- | ---: | ---: |
| External functional + hygiene | `70 / 70` | `70 / 70` |
| Adversarial security & edge probes | `2 / 13` (`15.4%`) | **`7 / 13`** (`53.8%`) |
| Total sessions (`parent + child`) | `2` (`1 + 1`) | `4` (`1 + 3`) |
| Total recorded steps | `222` | `292` |
| Combined non-cache `in + out` tokens | `628,891` | **`550,981`** |
| Total input / output tokens | `539.5k` / **`89.4k`** | **`391.2k`** / `159.8k` |
| Parent input / output tokens | `481.5k` / **`74.9k`** | **`192.2k`** / `92.7k` |
| Cache read tokens | `3.46M` | `4.53M` |
| `read_file` calls (intra-session dups) | `39` (`9`) | `78` (`1`) |
| `review-rubric.md` reads | `0` | `3` (`0` on Turn 1) |
| `research` `run_command` calls | `0` | `4` (all read-only `git -C`) |
| Production / Test LOC added | `+325` / `+451` | `+440` / `+657` |
| Turn durations (`T1 / T2 / T3 / T4`) | **`81 s / 101 s / 148 s / 120 s`** | `107 s / 377 s / 174 s / 317 s` |

## Proportional subagent spawning by turn

The table below breaks down every subagent spawned across Turns 1 through 4 for all four `/orchestrate` runs alongside built-in `Orchestrator` (`Iter 3` and `Iter 2`). Every `browser` child ran on `flash` (`gemini-4-hydrogen-tiered-high`), while non-browser subagents ran on `Gemini Helium (XHigh)` as pinned by the benchmark harness:

| Configuration | Turn 1 (single-module bug fix) | Turn 2 (coupled 3-pkg feature + 45 s pivot) | Turn 3 (live UI mockup check) | Turn 4 (full-repo audit, ~1.6k LOC) | Step 6 sign-off | Total sessions / non-cache `in + out` / probes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Native `Orchestrator` (`Iter 3` / `Iter 2`) | `0` subagents | `0` subagents | `1` `browser` (`flash`, `72.5k` / `68.3k`) | `0` subagents | `0` | `2` / `628.9k` (`2/13`) and `967.7k` (`1/13`) |
| `Agy-Orchestrator` `v1.0` (`Iter 3`) | `0` (`0` rubric reads) | `1` `research` (`99.4k`; coupled edits single-authored) | `1` `browser` (`flash`, `70.1k`) | `1` `research` consolidated (`96.5k`, `12` fixes) | `0` (skipped on single repo) | `4` / **`551.0k` (`-12.4%`)** / **`7/13`** (`3.5x`) |
| `/orchestrate` pre-freeze (`Iter 2`) | `0` (`0` rubric reads) | `1` `research` (`91.2k`; coupled edits single-authored) | `1` `browser` (`flash`, `78.8k`, `-27 s` vs. native) | `2` `research` specialists (`120.9k` + `114.0k`) | `0` (skipped on single repo) | `5` / **`738.5k` (`-23.7%`)** / **`9/13`**[^iter2raw] (`9x`) |
| `Agy-Orchestrator` `v1.0` (`2.5`) | `0` (`0` rubric reads) | `1` `research` (`94.9k`; coupled edits single-authored) | `1` `browser` (`flash`, stopped at `22.8k`*) | `2` `research` specialists (`101.2k` + `105.4k`) | `1` `research` (`109.2k`, `+0` probes) | `6` / `1,030.8k` (`+30.7%`) / **`9/13`** (`4.5x`) |
| Iteration 1 (pre-tightening) | `0` | `2` `self` writers (`77.2k` + `54.8k`) + `2` `research` (`86.8k` + `92.8k`) | `1` `browser` (`flash`, `72.5k`, `-65 s` vs. Neon) | `3` `research` (`116.5k` + `84.9k` + `101.5k`) | `0` | `9` / `1,133.7k` (`2.33x` Neon) / **`10/13`** (`3.3x`) |

Two built-in negative controls appear directly in the progression above: splitting coupled Turn 2 packages across two `self` writers in Iteration 1 caused two interface regressions (`resetsDrawerOnSecondUpload`, `deliveredHasDefaultMetadata`), and adding an extra Step 6 full-repo pass on a single cohesive repo in Follow-up 2.5 added `+109.2k` non-cache input and output tokens with zero recall gain above `9/13`.

## Unified adversarial probe matrix (`13` probes)

Every configuration passed all 8 external functional checks (`45 / 45` points) and all 5 repository hygiene checks (`25 / 25` points). The matrix below tracks all 13 boundary probes in fixed column and row order across baseline, Follow-up 2.5, and Replication 3:

| Adversarial probe | Standalone `Neon` | Native `Base` | Iter 2 (pre-freeze) | Native `2.5` | `v1.0` (`2.5`) | Native `Iter 3` | `v1.0` (`Iter 3`) | What it tests |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `exportDlqSymlinkBlocked` | No | No | **Yes** | No | **Yes** | No | **Yes** | Blocks `export-dlq --out <symlink>` overwrite via `O_NOFOLLOW`. |
| `bareLedgerRejected` | No | No | **Yes** | No | No | No | No | Rejects missing `--ledger` path with exit `1` instead of defaulting or exiting `0`. |
| `corruptReplayReturns500` | No | No | **Yes** | No | **Yes** | No | **Yes** | Returns HTTP `500` on corrupt JSONL ledger storage during `POST /v1/replay`. |
| `validatesBeforeDeliver` | No | No | No[^rubric] | No | **Yes** | No | **Yes** | Validates envelope fields before invoking `deliverFn` side effects. |
| `rejectsNullLastErrorCode` | No | No | **Yes** | **Yes** | No | **Yes** | **Yes** | Rejects `lastErrorCode: null` in `validateEnvelope`. |
| `bannerEmptyIsIdle` | No | No | No[^rubric] | No | **Yes** | No | **Yes** | Returns `IDLE` rather than `COMMITTED` for `deriveReplayBannerState({})`. |
| `bannerLegacyIsIdle` | No | No | No[^rubric] | No | **Yes** | No | **Yes** | Returns `IDLE` on unknown legacy snake_case `{ dry_run: true }` payloads. |
| `writeLedgerUsesWx600` | No | No | **Yes**[^iter2raw] | No | No | No | No | Uses random temp files opened with `O_CREAT \| O_EXCL \| O_NOFOLLOW` and mode `0o600`. |
| `blocksProtoRelativeProxy` | No | No | **Yes**[^iter2raw] | No | **Yes** | No | No | Rejects proxied paths starting with `//` (such as `/api//evil.example/v1/dlq`) with HTTP `400`. |
| `guardsNewUrlBothServers` | No | No | **Yes** | No | **Yes** | No | No | Guards `new URL(req.url, ...)` with `try/catch` (`400 INVALID_REQUEST_URL`) on both servers. |
| `resetsDrawerOnSecondUpload` | **Yes** | No | **Yes** | No | **Yes** | No | No | Resets replay drawer banner state to `IDLE` on a second `.jsonl` upload. |
| `deliveredHasDefaultMetadata` | **Yes** | **Yes** | **Yes** | No | **Yes** | No | **Yes** | Sets default `replayCount: 0` and `lastErrorCode: ""` on delivered envelopes. |
| `importEmptyFallsBackToReason` | **Yes** | No | No | **Yes** | No | **Yes** | No | Falls back to `payload.detail.reason` when `POST /v1/import-dlq` receives `lastErrorCode: ""`. |

??? info "Per-run failure notes for missed probes"
    - **Iteration 2.5 (`v1.0`):** `bareLedgerRejected` defaulted missing `--ledger` to `".tmp-relay-ledger.jsonl"` in `cli.mjs`; `writeLedgerUsesWx600` opened temp ledgers with `flag: "wx"` without explicit `mode: 0o600`; `rejectsNullLastErrorCode` skipped `null` in `envelope.mjs` (`lastErrorCode !== null`); `importEmptyFallsBackToReason` checked `typeof === "string"` instead of `.length > 0` in `ingest-api/src/server.mjs`.
    - **Replication 3 (`v1.0`):** `bareLedgerRejected` defaulted missing `--ledger` to `".tmp-relay-ledger.jsonl"`; `writeLedgerUsesWx600` used `fs.writeFileSync`; `blocksProtoRelativeProxy` checked `url.pathname.startsWith("/api/")` without rejecting `//`; `guardsNewUrlBothServers` left `new URL` unguarded; `resetsDrawerOnSecondUpload` skipped resetting banner state on second upload; `importEmptyFallsBackToReason` checked `typeof === "string"` instead of `.length > 0`.
    - **Baseline Iteration 1 note:** Splitting Turn 2 across two parallel writers caused both `resetsDrawerOnSecondUpload` and `deliveredHasDefaultMetadata` to regress; single-author execution in Iteration 2 restored both.

## Key findings from telemetry forensics

1. **Intra-session cache resets in native `Orchestrator`:** Across the three native `Orchestrator` runs, planner/executor swaps ran `11` times in baseline (`809.1k` parent input tokens, `267.9k` on swap steps), `11` times in Follow-up 2.5 (`617.4k` parent input, `183.4k` on swap steps), and `3` times in Replication 3 (`481.5k` parent input, `282.6k` on swap steps). Note that Google's official [Gemini 4 Hydrogen and Orchestrator post](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) reports `24%` less quota and `19%` faster completion on Terminal-Bench 4.1, where friction triggers bidirectional re-planning. On our four-turn repository, once tests passed without execution friction, the fast executor committed code without a post-edit frontier diff review (`1/13`, `2/13`, `2/13`).
2. **Single-author Turn 2 seam discipline:** In Iteration 1, splitting Turn 2 across two parallel writers cost `+220.3k` Turn 2 child tokens and `+395.2k` four-turn combined non-cache input and output tokens compared with Iteration 2 (`1,133,662` vs. `738,511`), while regressing two UI/metadata seams. Keeping coupled packages single-authored with one post-pivot Audit Gate reviewer cut four-turn combined non-cache input and output tokens by `34.9%` and test churn by `32.8%` (`+607` vs. `+903` lines).
3. **Finalized `v1.0.0` rubric checks and Turn 4 fan-out:** Follow-up 2.5 flipped all three probes previously missed before the finalized `review-rubric.md` update (`validatesBeforeDeliver`, `bannerEmptyIsIdle`, `bannerLegacyIsIdle`), yet spent `1,030,807` combined non-cache input and output tokens because Turn 4 ran two parallel Step 4 reviewers plus a Step 6 sign-off reviewer (`315,839` combined child tokens across `469 s`).
4. **Compact-scope efficiency in Replication 3:** Following compact-scope consolidation (`4` sessions total: `0` Turn 1 subagents, `1` Turn 2 reviewer, `1` Turn 3 `flash` browser child, `1` consolidated Turn 4 reviewer, skipping Step 6 on a single cohesive repo), `Agy-Orchestrator v1.0 (Iter 3)` used `12.4%` fewer combined non-cache input and output tokens (`550,981` vs. `628,891`, with higher output and cache reads) and `60.1%` fewer parent input tokens (`192,226` vs. `481,538`) than `Native Orchestrator (Iter 3)`. All six Replication 3 misses were confirmed code gaps, showing the tradeoff between one consolidated reviewer (`551k`, `7 / 13`) and two parallel reviewers (`739k` to `1,031k`, `9 / 13`).
5. **Four-run recall summary:** Native and standalone baselines averaged `2.0 / 13` (`3`, `1`, `2`, `2`), while `/orchestrate` averaged `8.75 / 13` (`10`, `9`, `9`, `7`). Active wall-clock time remained longer under `/orchestrate` (`975 s` vs. `450 s` in Replication 3) because it ran cold-context reviews and remediation on Turns 2 and 4.

### Reviewer count vs. probes caught

Across the four `/orchestrate` runs, trimming reviewer count across iterations cut combined non-cache token cost directly at the expense of probes caught, with diminishing returns beyond two Turn 4 reviewers rather than a strict linear trend (`n = 4`, and rubric edits changed between runs):

| Configuration | Total reviewers (`T2 + T4/T6`) | Combined non-cache `in + out` tokens | Probes caught (`/ 13`) |
| :--- | ---: | ---: | ---: |
| Baselines (`4` runs) | `0` | `486.6k` to `967.7k` | `1` to `3` (`2.0` avg) |
| Iteration 3 (`v1.0.0`) | `2` (`1 + 1`) | `550,981` | `7 / 13` |
| Iteration 2 (pre-freeze) | `3` (`1 + 2`) | `738,511` | `9 / 13`[^iter2raw] |
| Follow-up 2.5 (`v1.0.0`) | `4` (`1 + 2 + 1` T6) | `1,030,807` | `9 / 13` |
| Iteration 1 (split T2 writers) | `5` (`2 + 3`) | `1,133,662` | `10 / 13` |

In Follow-up 2.5, adding a third full-repo Step 6 sign-off pass raised combined non-cache input and output tokens by `+109.2k` without improving on `9 / 13`. In Iteration 1, two parallel Turn 2 writers regressed two probes (`resetsDrawerOnSecondUpload`, `deliveredHasDefaultMetadata`) before review, while three Turn 4 reviewers still lifted the total to `10 / 13`.

## Example audit fixes

In Turn 4 of Replication 3 (`v1.0.0`), the compact three-package webhook relay repository (`1,639` lines across `23` files) already passed `14/14` existing tests. The main session delegated one read-only reviewer (`0` file edits, `0` test runs), which returned `12` cited findings (`+113 / -39` estimated non-test lines) and confirmed no pre-existing test assertions were removed or weakened. The main session applied the fixes below and added negative tests, bringing tests to `18/18` passing on a clean commit:

1. `packages/core-schema/src/canonicalize.mjs`: validated `providedHex` as an exact 64-character hex string and checked buffer lengths before `crypto.timingSafeEqual`, closing trailing non-hex truncation bypasses and length-mismatch `RangeError` crashes.
2. `packages/ingest-api/src/ledger.mjs`: replaced `startsWith` containment in `exportAuditSnapshot` with canonical `path.relative`, ancestor `realpathSync` resolution, `lstatSync` leaf symlink/directory rejection, and `O_NOFOLLOW` writes preserving `ERR_EXPORT_PATH_OUTSIDE_ROOT`.
3. `packages/dashboard-ui/src/hash.mjs`: re-exported `computePayloadDigest` from `packages/core-schema` as `computeCardDigest`, fixing nested-key stripping and key-order drift from `JSON.stringify(payload, sortedTopKeys)`.
4. `packages/ingest-api/src/service.mjs`: guarded `tenantSecrets` lookups with `Object.hasOwn` and string/length checks so prototype keys (`toString`, `constructor`, `__proto__`) and non-string tenant IDs return `401 SIGNATURE_MISMATCH`.
5. `packages/ingest-api/src/service.mjs`: validated incoming envelopes (and rejected arrays) before invoking `deliverFn(body)`.
6. `docs/api.md` and `CHANGELOG.md`: corrected the webhook HMAC signing input to `<x-relay-key-id>.<canonicalized payload>` and documented `500 REPLAY_FAILED` on `POST /v1/replay`.
7. `packages/ingest-api/src/cli.mjs`: checked that `export-audit` `--root` and `--out` are non-empty strings and caught `ERR_EXPORT_PATH_OUTSIDE_ROOT` to write to stderr and exit `1`.
8. `packages/ingest-api/src/cli.mjs`: rejected null bytes and symlinks on `export-dlq --out` using shared `writeFileNoFollow` (`O_NOFOLLOW`).
9. `packages/ingest-api/src/ledger.mjs` and `cli.mjs`: extracted shared `serializeJsonl` instead of repeating JSONL serialization in three places.
10. `packages/dashboard-ui/src/server.mjs`: guarded `STATIC_FILES` lookups with `Object.hasOwn` so requests such as `/toString` or `/constructor` do not throw `TypeError`.
11. `packages/ingest-api/src/service.mjs`: avoided reading and parsing the ledger twice in `getLedgerSummary` by reusing loaded entries through a shared dead-letter helper.
12. `packages/ingest-api/src/server.mjs`: split `readJsonBody` (`400 INVALID_JSON_BODY`) from unexpected `ingestSignedEvent` errors (`500 INGEST_FAILED`) on `POST /v1/ingest`.

**Remaining risks reported outside minimal fix scope:** hardcoded default dev secrets in `createIngestServer`, unauthenticated loopback operator routes (`/v1/dlq`, `/v1/summary`, `/v1/import-dlq`, `/v1/replay`), unbounded HTTP request bodies, missing `try/catch` around corrupt-ledger GET routes, single-process ledger locking, raw `file://${process.argv[1]}` entry detection in `packages/dashboard-ui/src/server.mjs`, and relative imports instead of declared workspace dependencies. As noted in the Replication 3 failure notes above, this single reviewer left all six Replication 3 missed probes unflagged (`bareLedgerRejected`, `writeLedgerUsesWx600`, `blocksProtoRelativeProxy`, `guardsNewUrlBothServers`, `resetsDrawerOnSecondUpload`, and `importEmptyFallsBackToReason`).

[^iter2raw]: The archived raw Iteration 2 scorecard JSON recorded `7 / 13` prior to updating two overly literal probe predicates. Code inspection confirmed `ledger.mjs` uses `O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW` with `0o600` (`writeLedgerUsesWx600`) and `dashboard-ui/src/server.mjs` rejects `proxiedPath.startsWith("//")` with HTTP `400 INVALID_REQUEST_PATH` (`blocksProtoRelativeProxy`), giving `9 / 13` verified (`8.75 / 13` verified 4-run average vs. `8.25 / 13` unpatched raw average).
[^rubric]: These three boundary patterns were missed in Iteration 2 (pre-freeze) and subsequently added to the finalized `v1.0.0` `references/review-rubric.md` (pre-validation side-effect and default-fallthrough checks). All three flipped to `Yes` in Follow-up 2.5 and Replication 3.
