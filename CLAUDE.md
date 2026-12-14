# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

后端无关的 AI 聊天界面组件库（Vue 3.5+ / TypeScript 5 / Vite 6 / pnpm 9 monorepo）。当前为 **Phase 1 MVP**；multimodal / agent 属于 Phase 2，包尚未创建。技术方案文档在仓库上级目录《AI聊天界面组件库技术方案.md》。

## 常用命令

```bash
pnpm install                                  # 安装依赖
pnpm dev                                      # VitePress 文档站（http://localhost:5173）
pnpm --filter @ai-chat/playground dev         # Playground 演示应用（mock adapter）
pnpm build                                    # 构建所有包（pnpm 按拓扑顺序）
pnpm test                                     # Vitest 全量测试
pnpm vitest run packages/core/src/composables/useChat.spec.ts   # 运行单个测试文件
pnpm lint                                     # ESLint
pnpm format                                   # Prettier
pnpm typecheck                                # vue-tsc 全包类型检查（并行）
pnpm changeset                                # 添加 changeset
pnpm release                                  # pnpm build && changeset publish
```

CI（`.github/workflows/ci.yml`）按 lint → typecheck → build → test 顺序执行，提交前建议本地跑同样顺序。

## Git 协作流程（分支 + PR）

功能开发一律走「切分支 → commit 关联 issue → 远端 PR」流程，**不直接向 `main` 提交功能代码**：

1. **开工**：从最新 `main` 切出分支，命名 `<type>/<issue号>-<短名>`（type 取 feat / fix / chore / docs，如 `feat/2-file-upload`）。
2. **开发完成后**：
   - 本地按 CI 同序验证：lint → typecheck → build → test
   - 检查 GitHub Issues 找到对应 issue 并完成提交：commit 消息用 Conventional Commits（`feat:` / `fix:` / `chore:` / `docs:`）且带上 issue 号，如 `feat: 新增 FileUpload 组件 (#2)`。若无独立 issue（如 roadmap #1 中的复选框项），先为其创建 issue 再关联
3. **创建 PR**：推送分支到远端，创建 PR 并编写描述，需包含：改动摘要、关联 issue（正文写 `Closes #N`，合并后自动关闭对应 issue）、验证方式。
4. **收尾**：PR 合并后，勾选 roadmap issue #1 中已完成项的复选框。

> 本环境无 `gh` CLI，GitHub 操作用 `curl` + `.env` 中的 `GITHUB_TOKEN` 调 REST API（`.env` 已 gitignore，勿提交）。创建 PR 示例：
>
> ```bash
> set -a; source .env; set +a
> curl -s -X POST -H "Authorization: Bearer $GITHUB_TOKEN" \
>   -H "Accept: application/vnd.github+json" \
>   https://api.github.com/repos/yanjian2323/ai-chat-ui/pulls \
>   -d '{"title":"...","head":"feat/2-file-upload","base":"main","body":"... Closes #2"}'
> ```

## Git 提交规范

- 使用 Conventional Commits 格式
- commit message 使用中文 subject
- subject 不超过 50 字
- body 说明“为什么改”而非“改了什么”
- scope 使用模块名（如 button、input、theme、docs）
- 用户要求提交代码时，只提交当前会话中影响到或修改到的文件
- 不要添加 Co-Authored-By 行

## 代码修改规范

- 不要删除你不确定是否使用的代码，先标记 TODO
- 不要重构你没有被要求重构的代码
- 不要修改你不直接相关的文件
- 每次改动只做被要求的事，不多不少
- 修改前先阅读相关文件，理解上下文

## 架构

包依赖方向（`@ai-chat/*` 均为 workspace 包）：

- **`packages/core`**（`@ai-chat/core`）：无运行时依赖。`ChatAdapter` 接口 + `defineChatAdapter` + `useChat` composable
- **`packages/vue`**（`@ai-chat/vue`）：依赖 core（`workspace:*`）。纯展示组件：ChatWindow / MessageList / MessageBubble / InputArea / StreamText
- **`packages/markdown`**（`@ai-chat/markdown`）：**不依赖 core**，仅 peerDep vue。MarkdownRenderer / CodeBlock / LatexBlock
- **`packages/docs`**、**`playground`**：消费端，不对外发布

核心数据流：`useChat.send()` → 追加 user 消息和一条空 reactive assistant 消息 → `adapter.sendMessage()`（`AsyncGenerator<StreamChunk>`）→ `text` chunk 追加进 assistant.content → 组件响应式渲染。

### core 约定

- `StreamChunk.type`：`text` / `tool_call` / `thinking` / `error` / `done`；`error` chunk 抛为异常，`done` 终止消费
- AbortSignal 中断**不算错误**：保留已收到的部分内容；出错且 assistant 消息仍为空时将其从列表移除
- `maxHistory` 只限制发给 adapter 的历史条数（不含正在流式输出的 assistant 消息）
- 不用 Pinia：`useChat` 返回 `Ref`，组件级状态，支持同页多实例

### markdown 渲染管线

- `segmentContent()` 先把消息内容切成 `text` / `code` / `math` 三种 Segment，再分发给 markdown-it / CodeBlock / LatexBlock。**未闭合 fence（流式中间态）按代码块处理**；块级 `$$...$$` 在 segment 层切分，不进 markdown-it
- CodeBlock 用 Shiki v3 的 `codeToHtml`——**异步 API**，在 `onMounted`/watch 中高亮，未知语言降级纯 `<pre>`
- 行内公式是手写的 markdown-it 插件（`katexPlugin.ts`），**不要**改用 `@mdit/plugin-katex`（其运行时 `import 'node:module'` 不能用于浏览器）

### 构建关键坑

- **vite lib mode 不会自动 externalize dependencies**——各包新增运行时依赖必须手动加进该包 `vite.config.ts` 的 `rollupOptions.external`
- 各包 CSS 产物固定为 `style.css`，与 package.json exports 的 `./style.css` 对应（`cssFileName: 'style'`）
- 样式统一走 CSS Variables（`--ai-chat-*`），零外部 CSS 依赖，不用 Tailwind

### 测试

spec 与源码同目录（`*.spec.ts`），由根 `vitest.config.ts` 统一收集（jsdom 环境，include `packages/*/src/**/*.spec.ts`）。新增包无需单独的 vitest 配置。

## 版本发布

Changesets fixed 组（core / vue / markdown）统一版本号；新增包（如 Phase 2 的 multimodal / agent）时需手动加入 `.changeset/config.json` 的 fixed 组——Changesets v3 会校验包名必须真实存在。changesets 相关命令依赖 git 提交历史，全新仓库（无 commit）时 `changeset status` 会报错。

## 依赖版本策略

2026-12 已全量升级（Vite 8 / Vitest 5 / ESLint 10 / TS 6 / shiki 4 / katex 0.19 / markdown-it 15）。两项**有意不升**到 registry latest：

- `typescript` 6.0.3：7.x 被 typescript-eslint 8.x 的 peer 上限（`<6.1.0`）挡住；等 typescript-eslint 支持后再升
- `@types/node` 22.x：跟随 CI 与实际运行的 Node 大版本，不跟 latest

测试环境注意：`vitest.setup.ts` 给 jsdom 补了 `Blob`/`DecompressionStream`（jsdom 未实现 `Blob.stream()`，shiki v4 wasm 引擎模块顶层依赖它）。依赖更新流程见 `.claude/skills/update-deps/SKILL.md`。
