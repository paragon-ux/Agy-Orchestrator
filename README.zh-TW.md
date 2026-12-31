<p align="center">
  <img src="https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/assets/logo.svg" width="140" alt="Agy-Orchestrator 八角形閘門徽標，內含一個協調節點與三條子代理通道">
</p>

<h1 align="center">Agy-Orchestrator</h1>

<p align="center"><strong>專為 Google Antigravity 打造的零 Hook、零 MCP 子代理編排與全新上下文審查外掛</strong></p>

<p align="center">
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/CHANGELOG.md"><img src="https://img.shields.io/github/v/tag/paragon-ux/Agy-Orchestrator?label=version&amp;sort=semver&amp;style=flat-square&amp;color=38BDF8&amp;labelColor=0F172A" alt="version"></a>
  <a href="https://www.npmjs.com/package/agy-orchestrator"><img src="https://img.shields.io/npm/v/agy-orchestrator?style=flat-square&amp;logo=npm&amp;logoColor=white&amp;color=CB3837&amp;labelColor=0F172A" alt="npm version"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/installation/"><img src="https://img.shields.io/badge/node-%3E%3D22-22C55E?style=flat-square&amp;logo=node.js&amp;logoColor=white&amp;labelColor=0F172A" alt="Node.js >= 22"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/package.json"><img src="https://img.shields.io/badge/runtime%20deps-0-38BDF8?style=flat-square&amp;labelColor=0F172A" alt="Runtime Dependencies: 0"></a>
  <a href="https://paragon-ux.github.io/Agy-Orchestrator/installation/"><img src="https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows-64748B?style=flat-square&amp;labelColor=0F172A" alt="Platforms: Linux, macOS, Windows"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&amp;labelColor=0F172A" alt="License: MIT"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/ci-matrix.yml"><img src="https://img.shields.io/github/actions/workflow/status/paragon-ux/Agy-Orchestrator/ci-matrix.yml?branch=main&amp;label=CI&amp;style=flat-square&amp;labelColor=0F172A" alt="CI"></a>
  <a href="https://github.com/paragon-ux/Agy-Orchestrator/actions/workflows/github-code-scanning/codeql"><img src="https://img.shields.io/github/actions/workflow/status/paragon-ux/Agy-Orchestrator/github-code-scanning%2Fcodeql?branch=main&amp;label=CodeQL&amp;style=flat-square&amp;labelColor=0F172A" alt="CodeQL"></a>
</p>

<p align="center"><a href="README.md">English</a> &middot; <a href="README.zh-CN.md">简体中文</a> &middot; <strong>繁體中文</strong> &middot; <a href="https://paragon-ux.github.io/Agy-Orchestrator/">文件</a> &middot; <a href="CHANGELOG.md">更新日誌</a></p>

**Agy-Orchestrator** 為 Google Antigravity 提供 `/orchestrate` 技能，不需要任何 Hook、MCP 伺服器或 SDK 設定。它將彼此關聯的修改保留在同一個持續執行的主工作階段中，避免對話中途切換模型導致提示快取失效，僅在既定審查檢查點或任務可清楚拆分時，按需啟動原生的 `research`、`self` 與 `browser` 子代理。

| 對抗性缺陷召回 | 合併非快取 Token | 主工作階段輸入 Token | 開銷與安裝 |
| :---: | :---: | :---: | :---: |
| **`8.75 vs. 2.0 / 13`**<br><sub>相較內建 `Orchestrator` 為 `3.5x` 至 `9x`</sub> | **`-12.4%` 至 `-23.7%`**<br><sub>完整跑完的 `Orchestrator` 對照</sub> | **`-60.1%` 至 `-71.2%`**<br><sub>`70/70` 項常規檢查全數通過</sub> | **`0` Hook &middot; `0` MCP**<br><sub>`0` 執行期相依 &middot; 閒置約 `100-150` tok</sub> |

---

## 快速開始

需要 **Node.js 22+** 與 Google Antigravity（`agy` CLI 或 Desktop IDE），支援 Linux、macOS 與 Windows（`0` 執行期相依套件）。

```bash
# 安裝外掛與受管 CLI 入口
npx --package=agy-orchestrator agy-orchestrator setup

# 驗證外掛連結、隨附技能檔案與啟用狀態
npx --package=agy-orchestrator agy-orchestrator status
```

> [!TIP]
> 安裝完成後，重新載入 Antigravity Desktop IDE 或開啟新的 `agy` 工作階段，即可在對話中直接執行 `/orchestrate`。

```text
/orchestrate 重現並修復突發流量下偶發的 401 webhook 簽章遺失問題
```

`setup` 會執行的動作：

- 將外掛連結或複製到 `~/.gemini/config/plugins/agy-orchestrator`，並在 `~/.gemini/antigravity/bin` 建立一個 CLI 入口。
- 不會修改 `config.json`、`hooks.json` 或 `mcp_config.json`，也不會安裝任何 Hook、MCP 伺服器或背景常駐程式。
- 關於 `PATH` 設定、本機儲存庫檢出以及封存早期獨立安裝的技能副本（`--retire-loose-skill`），請參閱 [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/)。

### 解除安裝

```bash
# 暫不移除，僅停用外掛（隱藏啟動時載入的簡短技能摘要）
agy plugin disable agy-orchestrator

# 僅移除本外掛與 CLI 入口
npx --package=agy-orchestrator agy-orchestrator uninstall
```

想暫時停用時，也可以直接不使用 `/orchestrate`。解除安裝不會動到 `config.json`、其他外掛或非受管執行檔，重新載入或開啟新工作階段後即生效。

## 核心能力

- 小幅度修正直接留在主對話中完成，不額外啟動子代理。只有在任務規模足以帶來效益時，才啟動審查員與隔離撰寫者。
- 跨檔案或跨套件的關聯修改維持單一作者撰寫，避免平行寫入者在共用檔案與介面上發生衝突。只有彼此獨立的套件或儲存庫會在各自的 Git worktree 中平行運作。
- 較大改動在收尾前會接受獨立的全新唯讀 `research` 審查（不帶撰寫者既有假設），並依改動範圍動態調整人力：精簡範圍（最多約 2,500 行、15 個檔案）安排 1 名審查員，更大規模的變更則依子系統拆派多名專項審查員。
- 即時 DOM 與視覺檢查在隔離的 `browser` 子代理中執行（預設使用 `flash`），避免介面除錯雜訊進入主編碼工作階段。

## 使用方式

在對話中直接輸入 `/orchestrate <任務>`。請在模型選擇器或 `/model` 中選用獨立主模型（例如 `Gemini Neon` 或 `Gemini Carbon`）。`/orchestrate` 無法在對話中途切換目前啟用的主模型；若在內建 `Orchestrator` 模式下保留 `inherit`，啟動的會是巢狀的 `Orchestrator` 子代理，而非單一選定模型。

子代理模型選擇規則如下：

- 尚未設定偏好時，`/orchestrate` 會在啟動子代理前提出一個簡短問題（`inherit`、依角色分級或指定特定模型）。
- 若要略過提問（包含無人值守的 `agy -p` 執行），直接在提示詞或 `AGENTS.md` 中寫明偏好層級或模型名稱；未指定的子代理會繼承目前啟用的模型（`browser` 預設為 `flash`）。
- 啟用依角色分級後，較快層級（`flash_lite` 或 `flash`）負責範圍盤點與機械式檢查，較強層級（`pro` 或指定頂級推理模型）負責規格比對、安全審查與最終簽核，主模型全程維持不變。

## 代理上下文負擔

閒置時，Antigravity 只會看到啟動時載入的簡短技能摘要（約 `100` 至 `150` 個 token）。執行 `/orchestrate` 後，六步驟循環會依需求搭配 `skills/orchestrate/references/` 底下的 4 份隨附參考檔案：

- `starter-prompt.md` 負責啟動檢查、Git 安全規範與端對端驗證，改編自 OpenAI Cookbook 的 [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)。若本機已安裝 `/starter-prompt`，優先沿用本機版本。
- `nonhuman.md` 與 `ponytail.md` 規範批次工具呼叫、最小化差異範圍，以及優先重用現有輔助函式而非額外建立抽象層。若本機已安裝對應技能，優先沿用本機版本。
- `review-rubric.md` 一律由本外掛載入，且僅於啟動唯讀審查員時載入。它依影響程度分級問題（`Blocker`、`High`、`Medium`、`Low`）並標記類別（必要規格修正 `Spec`、安全議題 `Security`、選用縱深強化 `Hardening` 或品質規範 `Hygiene`）。每項發現都附上精確的 `file:line` 參照、測試斷言檢查與預估改動行數（`Est. LOC`）。

## `/orchestrate` 運作流程

與透過共用訊息板非同步協作的 `/swarm` 不同，`/orchestrate` 由單一協調者主導線性六步驟循環：

| 步驟 | 負責人 | 執行內容 |
| :--- | :--- | :--- |
| `1. Map` | `research`（選用） | 在編輯前使用 `flash` / `flash_lite` 平行掃描大型規格書或參考儲存庫；小型任務略過此步驟。 |
| `2. Implement` | 主工作階段 / `self` | 端對端完成每個關聯單元（彼此獨立的單元可由 `self` 在各自 Git worktree 中執行）；錯誤修復在修改程式碼前先擷取失敗輸出。 |
| `3. Verify locally` | 單元負責人 | 執行格式化、靜態檢查與測試直到全部通過；審查前先合併獨立 worktree。 |
| `4. Audit gate` | `research`（唯讀） | 執行全新上下文審查：精簡範圍由 1 名審查員覆蓋，較大變更依子系統分派多名專項審查員。 |
| `5. Triage & fix` | 協調者 | 去除重複發現、裁決必要 `Spec` 與選用 `Hardening` 衝突、依 `Est. LOC` 檢核修復改動量並重跑驗證。 |
| `6. Final sign-off` | `research`（唯讀） | 多單元任務中檢查跨單元套件設定檔、核對清單與邊界介面；若第 4 步已涵蓋完整範圍，單單元任務可略過。 |

低於頂級推理層級的受委派撰寫者在觸發以下任一條件時，會將工作交回協調者：

- 修改範圍或公開簽章變更超出其分配路徑。
- 同一項檢查連續兩次失敗。
- 繼續推進需要在未經許可的情況下削弱或刪除測試。
- 遇上不明確或未在文件中說明的需求。

完整模型分級矩陣與範例請參閱 [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/)。

## 與內建 `Orchestrator` 比較

Google 在 [Gemini 4 Hydrogen 與 Orchestrator 官方公告](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) 中發表了內建 `Orchestrator`（單一對話中的規劃器/執行器循環）以及自訂 Antigravity SDK 管線。`/orchestrate` 補齊了兩者之間的互動式中間地帶，無需撰寫 SDK 樣板程式碼：

![內建 Orchestrator 模式與搭配 Agy-Orchestrator 的 Antigravity 架構比較](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/native-vs-orchestrator.svg)

| 任務情境 | 建議方案 | 原因 |
| :--- | :--- | :--- |
| 多步驟關聯功能、跨層錯誤修復、UI 檢查或安全稽核 | 使用 `/orchestrate` | 關聯修改維持單一作者撰寫、零 MCP 與 Hook 額外開銷，並在收尾前執行全新上下文唯讀審查。 |
| 跨領域 `/swarm` 協作板、開箱即用的 PR/全儲存庫審查或 SHA-256 稽核證據包 | 使用 [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) | 提供受治理的 `/swarm` 規劃、`/pr-review`、`/full-review`、`/day-one-review` 與獨立對話紀錄及雜湊摘要驗證。 |
| 速度優先且單元測試通過即可交付的工作 | 維持使用內建 `Orchestrator` | 略過編後審查，在完整跑完的對照測試中執行速度快上 `1.6x` 至 `2.2x`。 |
| 單檔案微調、文案編修、快速查詢或原型驗證 | 不必使用 `/orchestrate` | 審查與協調增加的等待時間高於這類低風險任務的回報。 |

## 與內建 `Orchestrator` 的基準測試

我們在一個包含三個套件的 Node.js webhook 中繼測試範例上執行了 4 組四輪對照實驗：3 組對照內建 `Orchestrator`（其中 2 組完整順暢跑完），1 組對照獨立 `Gemini Neon`，所有 `70 / 70` 項常規功能與品質檢查皆全數通過。

在這些實驗中，`/orchestrate` 平均捕獲了 **`8.75` vs. `2.0 / 13`** 個對抗性安全與邊界條件探測案例（相較內建 `Orchestrator` 為 `3.5x` 至 `9x`）。在兩組完整跑完的內建 `Orchestrator` 對照中，**合併非快取輸入與輸出 token 減少了 12.4% 至 23.7%**（主工作階段輸入 token 減少 60.1% 至 71.2%）。相應的取捨是較高的輸出量與快取讀取量，以及審查與修正所帶來的 1.6x 至 2.2x 實際執行時間增加。

![四組對照實驗中對抗性缺陷召回率與非快取輸入加輸出 token 消耗對比](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/orchestrator-benchmark.svg)

以上屬於早期結果（在單一四輪 Node.js 工作流程上進行的 `4` 組固定模型對照實驗），僅供方向性參考。逐輪輸入、輸出與快取讀取明細、探測案例細節與限制說明，請參閱 [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)。

## 完整文件

- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/)：安裝方式、`PATH` 設定、隨附相依項目、早期獨立技能封存與解除安裝。
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/)：六步驟循環、模型路由、審查評分標準與交回觸發條件。
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/)：委派門檻、提示快取行為、唯讀命令邊界與瀏覽器沙箱暫存。
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)：對照實驗結果、逐輪明細表、限制條件與稽核修復紀錄。
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/)：子命令、旗標參數、結束碼與 `plugin.json` 欄位說明。
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/)：封裝白名單驗證、發布前檢查、測試套件與版本發布流程。

## 相關專案

以下獨立 Antigravity 外掛可單獨使用，也能搭配運作（`Agy-Orchestrator` 本身是 `0` Hook、`0` MCP 的純技能外掛，專注於單一協調者的關聯編碼與線性審查）：

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad)（[文件](https://paragon-ux.github.io/Agy-Squad/)）：受治理的 `/swarm` 協作板、子代理審查群組、開箱即用的審查指令（`/pr-review`、`/full-review`、`/day-one-review`），以及 SHA-256 與對話紀錄稽核證據包。
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver)（[文件](https://paragon-ux.github.io/Agy-Context-Saver/)、[Core ACS](https://paragon-ux.github.io/Agy-Context-Saver/core-acs/)、[ACS-Transcript](https://paragon-ux.github.io/Agy-Context-Saver/transcript/)）：在任意工作階段底層執行的 `v3.0` 全域 `PreToolUse` Hook、RTK 輸出壓縮、用於批次多檔案程式碼讀取的 **Visual Context Pack**（`agy-context pack`），以及本機對話紀錄召回與存取引擎。

## 授權條款

MIT License. Copyright (c) 2026 paragon-ux.
