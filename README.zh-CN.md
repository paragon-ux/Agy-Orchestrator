<p align="center">
  <img src="https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/assets/logo.svg" width="140" alt="Agy-Orchestrator 八角形闸门徽标，内含一个协调节点和三条子代理通道">
</p>

<h1 align="center">Agy-Orchestrator</h1>

<p align="center"><strong>面向 Google Antigravity 的零 Hook、零 MCP 子代理编排与全新上下文审查插件</strong></p>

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

<p align="center"><a href="README.md">English</a> &middot; <strong>简体中文</strong> &middot; <a href="README.zh-TW.md">繁體中文</a> &middot; <a href="https://paragon-ux.github.io/Agy-Orchestrator/">文档</a> &middot; <a href="CHANGELOG.md">更新日志</a></p>

**Agy-Orchestrator** 为 Google Antigravity 提供 `/orchestrate` 技能，无需任何 Hook、MCP 服务器或 SDK 配置。它将关联修改保留在同一个持续运行的主会话中，避免对话中途切换模型导致提示词缓存失效，只在既定审查检查点或任务可清晰拆分时，按需启动原生的 `research`、`self` 和 `browser` 子代理。

| 对抗性缺陷召回 | 合并非缓存 Token | 主会话输入 Token | 开销与安装 |
| :---: | :---: | :---: | :---: |
| **`8.75 vs. 2.0 / 13`**<br><sub>相对内置 `Orchestrator` 为 `3.5x` 至 `9x`</sub> | **`-12.4%` 至 `-23.7%`**<br><sub>完整跑完的 `Orchestrator` 对照</sub> | **`-60.1%` 至 `-71.2%`**<br><sub>`70/70` 项常规检查全部通过</sub> | **`0` Hook &middot; `0` MCP**<br><sub>`0` 运行时依赖 &middot; 空闲约 `100-150` tok</sub> |

---

## 快速开始

需要 **Node.js 22+** 与 Google Antigravity（`agy` CLI 或 Desktop IDE），支持 Linux、macOS 与 Windows（`0` 运行时依赖）。

```bash
# 安装插件与受管 CLI 入口
npx --package=agy-orchestrator agy-orchestrator setup

# 验证插件链接、随附技能文件与启用状态
npx --package=agy-orchestrator agy-orchestrator status
```

> [!TIP]
> 安装完成后，重新加载 Antigravity Desktop IDE 或开启新的 `agy` 会话，即可在对话中直接运行 `/orchestrate`。

```text
/orchestrate 复现并修复突发流量下偶发的 401 webhook 签名丢失问题
```

`setup` 会执行的操作：

- 将插件链接或复制到 `~/.gemini/config/plugins/agy-orchestrator`，并在 `~/.gemini/antigravity/bin` 添加一个 CLI 入口。
- 不会改动 `config.json`、`hooks.json` 或 `mcp_config.json`，也不会安装任何 Hook、MCP 服务器或后台守护进程。
- 关于 `PATH` 配置、本地仓库检出以及归档早期独立安装的技能副本（`--retire-loose-skill`），请参阅 [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/)。

### 卸载方式

```bash
# 暂不卸载，仅暂停启用（隐藏启动时加载的简短技能摘要）
agy plugin disable agy-orchestrator

# 仅移除本插件与 CLI 入口
npx --package=agy-orchestrator agy-orchestrator uninstall
```

想临时停用时，也可以直接不调用 `/orchestrate`。卸载不改动 `config.json`、其他插件或非受管二进制文件，重载或开启新会话后生效。

## 核心能力

- 小改动直接留在主对话中完成，不启动额外子代理。只有当任务规模足以受益时，才启动审查员与隔离编写者。
- 跨文件或跨包的关联改动保持单一作者编写，避免并行写入者在共享文件与接口上冲突。只有彼此独立的包或仓库才会在各自的 Git worktree 中并行运行。
- 较大改动在收尾前会接受独立的全新只读 `research` 审查（不带编写者既有假设），按改动规模动态伸缩：紧凑范围（最多约 2,500 行、15 个文件）安排 1 名审查员，更大改动则按子系统拆分多名专项审查员。
- 实时 DOM 与视觉检查在隔离的 `browser` 子代理中运行（默认使用 `flash`），让界面调试噪声不进入主编码会话。

## 使用方式

在对话中直接输入 `/orchestrate <任务>`。请在模型选择器或 `/model` 中选用独立主模型（例如 `Gemini Neon` 或 `Gemini Carbon`）。`/orchestrate` 无法在对话中途切换当前激活的主模型；如果在内置 `Orchestrator` 模式下保留 `inherit`，启动的会是嵌套的 `Orchestrator` 子代理，而不是单一选定模型。

子代理模型选择规则如下：

- 未设置偏好时，`/orchestrate` 会在启动子代理前问一个简短问题（`inherit`、按角色分级或指定具体模型）。
- 如需跳过该提问（包括无人值守的 `agy -p` 运行），直接在提示词或 `AGENTS.md` 中写明偏好层级或模型名称；未指定的子代理默认继承当前激活模型（`browser` 默认为 `flash`）。
- 启用按角色分级后，更快层级（`flash_lite` 或 `flash`）负责范围测绘与机械检查，更强层级（`pro` 或指定顶级推理模型）负责规格对齐、安全审查与最终签收，主模型全程保持不变。

## 代理上下文开销

空闲状态下，Antigravity 仅看到启动时加载的简短技能摘要（约 `100` 至 `150` 个 token）。调用 `/orchestrate` 后，其六步循环会按需配合 `skills/orchestrate/references/` 下的 4 个随附参考文件：

- `starter-prompt.md` 负责启动巡检、Git 安全约束与端到端验证，改编自 OpenAI Cookbook 的 [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)。如果本地已安装 `/starter-prompt`，优先复用本地版本。
- `nonhuman.md` 与 `ponytail.md` 约束批量工具调用、最小改动范围，以及优先复用现有辅助函数而非新增抽象。如果本地已安装对应技能，优先复用本地版本。
- `review-rubric.md` 始终从本插件加载，且仅在启动只读审查员时加载。它按影响级别划分问题（`Blocker`、`High`、`Medium`、`Low`）并标注类别（必填规格修复 `Spec`、安全问题 `Security`、可选纵深加固 `Hardening` 或代码规范 `Hygiene`）。每条发现均附带精确的 `file:line` 引用、测试断言核查与预估改动行数（`Est. LOC`）。

## `/orchestrate` 工作流程

与基于共享消息板异步协作的 `/swarm` 不同，`/orchestrate` 由单一协调者主导线性六步循环：

| 步骤 | 负责人 | 执行内容 |
| :--- | :--- | :--- |
| `1. Map` | `research`（可选） | 在修改前使用 `flash` / `flash_lite` 并行扫描大型规格文档或参考仓库；小型任务跳过此步。 |
| `2. Implement` | 主会话 / `self` | 端到端实现每个关联单元（彼此独立的单元可由 `self` 在各自 Git worktree 中运行）；缺陷修复在改代码前先复现失败输出。 |
| `3. Verify locally` | 单元负责人 | 运行格式化、静态检查与测试直到全部通过；审查前先合并独立 worktree。 |
| `4. Audit gate` | `research`（只读） | 执行全新上下文审查：紧凑范围由 1 名审查员覆盖，更大改动按子系统分派多名专项审查员。 |
| `5. Triage & fix` | 协调者 | 合并去重审查发现，裁决必填 `Spec` 与可选 `Hardening` 冲突，按 `Est. LOC` 校核修复改动量并重跑验证。 |
| `6. Final sign-off` | `research`（只读） | 多单元任务中核验跨单元包配置、检查清单与边界接口；若第 4 步已完整覆盖范围，单单元任务可跳过。 |

低于顶级推理层级的委派编写者在触发以下任一条件时，会将工作交回协调者：

- 修改范围或公开签名变更超出其分配路径。
- 同一项检查连续两次失败。
- 继续推进需要在未经许可的情况下削弱或删除测试。
- 遇到不明确或未在文档中说明的需求。

完整模型分级矩阵与示例请参阅 [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/)。

## 与内置 `Orchestrator` 对比

Google 在 [Gemini 4 Hydrogen 与 Orchestrator 官方公告](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/) 中推出了内置 `Orchestrator`（单会话内的规划器/执行器循环）和自定义 Antigravity SDK 流水线。`/orchestrate` 填补了两者之间的交互式中间地带，无需编写任何 SDK 样板代码：

![内置 Orchestrator 模式与使用 Agy-Orchestrator 的 Antigravity 架构对比](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/native-vs-orchestrator.svg)

| 任务类型 | 建议方案 | 原因 |
| :--- | :--- | :--- |
| 多步骤关联功能、跨层缺陷修复、UI 检查或安全审计 | 使用 `/orchestrate` | 关联改动保持单一作者编写，零 MCP 与 Hook 开销，收尾前执行全新上下文只读审查。 |
| 跨领域 `/swarm` 协作板、开箱即用的 PR/整仓审查或 SHA-256 审计证据包 | 使用 [Agy-Squad](https://github.com/paragon-ux/Agy-Squad) | 提供受治理的 `/swarm` 规划、`/pr-review`、`/full-review`、`/day-one-review` 与独立会话日志及摘要校验。 |
| 速度优先且单元测试通过即可交付的工作 | 保持使用内置 `Orchestrator` | 省去改后审查环节，在完整跑完的对照测试中速度快 `1.6x` 至 `2.2x`。 |
| 单文件微调、文案修改、快速查询或原型验证 | 不必使用 `/orchestrate` | 审查与协调带来的等待时间高于这类低风险任务的收益。 |

## 与内置 `Orchestrator` 的基准对比

我们在一个包含三个包的 Node.js webhook 中继示例应用上运行了 4 组四轮对照实验：3 组对比内置 `Orchestrator`（其中 2 组完整无中断跑完），1 组对比独立 `Gemini Neon`，所有 `70 / 70` 项常规功能与规范检查均通过。

在这些实验中，`/orchestrate` 平均捕获了 **`8.75` vs. `2.0 / 13`** 个对抗性安全与边界条件探测用例（相对内置 `Orchestrator` 为 `3.5x` 至 `9x`）。在两组完整跑完的内置 `Orchestrator` 对照中，其**合并非缓存输入与输出 token 减少了 12.4% 至 23.7%**（主会话输入 token 减少 60.1% 至 71.2%）。相应的权衡是更高的输出量与缓存读取量，以及审查与修复带来的 1.6x 至 2.2x 实际耗时增长。

![四组对照实验中对抗性缺陷召回率与非缓存输入加输出 token 消耗对比](https://raw.githubusercontent.com/paragon-ux/Agy-Orchestrator/main/docs/assets/orchestrator-benchmark.svg)

以上为早期结果（在单一四轮 Node.js 工作流上进行的 `4` 组固定模型对照实验），仅作方向性参考。逐轮输入、输出与缓存读取明细、探针详情及局限说明请参阅 [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)。

## 完整文档

- [Installation & Setup](https://paragon-ux.github.io/Agy-Orchestrator/installation/)：安装步骤、`PATH` 配置、随附依赖、早期独立技能归档与卸载方法。
- [Workflow & Model Matrix](https://paragon-ux.github.io/Agy-Orchestrator/workflow/)：六步循环、模型路由、审查评分标准与交回触发条件。
- [Architecture & Guards](https://paragon-ux.github.io/Agy-Orchestrator/architecture/)：委派门槛、提示词缓存机制、只读命令边界与浏览器沙箱暂存。
- [Benchmarks vs. Native](https://paragon-ux.github.io/Agy-Orchestrator/benchmarks/)：对照实验数据、逐轮明细表、局限说明与审计修复记录。
- [CLI & Plugin Reference](https://paragon-ux.github.io/Agy-Orchestrator/tools/)：子命令、参数选项、退出码与 `plugin.json` 字段说明。
- [Publishing & Verification](https://paragon-ux.github.io/Agy-Orchestrator/publishing/)：打包白名单校验、发布预检、测试套件与版本发布流程。

## 相关项目

以下独立 Antigravity 插件可单独使用，也可组合搭配（`Agy-Orchestrator` 本身是 `0` Hook、`0` MCP 的纯技能插件，专注单协调者关联编码与线性审查）：

- [Agy-Squad](https://github.com/paragon-ux/Agy-Squad)（[文档](https://paragon-ux.github.io/Agy-Squad/)）：受治理的 `/swarm` 协作板、子代理评审组、开箱即用的审查命令（`/pr-review`、`/full-review`、`/day-one-review`），以及 SHA-256 与会话日志审计证据包。
- [Agy-Context-Saver](https://github.com/paragon-ux/Agy-Context-Saver)（[文档](https://paragon-ux.github.io/Agy-Context-Saver/)、[Core ACS](https://paragon-ux.github.io/Agy-Context-Saver/core-acs/)、[ACS-Transcript](https://paragon-ux.github.io/Agy-Context-Saver/transcript/)）：运行在任意会话之下的 `v3.0` 全局 `PreToolUse` Hook、RTK 输出压缩、用于批量多文件代码读取的 **Visual Context Pack**（`agy-context pack`），以及本地会话日志召回与访问引擎。

## 许可证

MIT License. Copyright (c) 2026 paragon-ux.
