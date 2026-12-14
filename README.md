# AI Chat UI

后端无关的 AI 聊天界面组件库（Vue 3.5+ / TypeScript 5 / Vite 6 / pnpm 9）。

依据《AI聊天界面组件库技术方案.md》初始化，当前为 **Phase 1 MVP**。

## 包结构

| 包                    | 说明                                                              |
| --------------------- | ----------------------------------------------------------------- |
| `@ai-chat/core`       | ChatAdapter 接口 + useChat composable + 流式处理（StreamChunk）   |
| `@ai-chat/vue`        | ChatWindow / MessageList / MessageBubble / InputArea / StreamText |
| `@ai-chat/markdown`   | MarkdownRenderer + CodeBlock（Shiki 异步高亮）+ KaTeX 公式        |
| `@ai-chat/docs`       | VitePress 文档站（含现场演示）                                    |
| `@ai-chat/playground` | 本地演示应用（mock adapter，无真实后端）                          |

multimodal / agent 为 Phase 2 范围，暂未创建。

## 常用命令

```bash
pnpm install   # 安装依赖
pnpm dev       # 启动文档站（VitePress，默认 http://localhost:5173）
pnpm build     # 构建所有包（core → vue → markdown → docs → playground）
pnpm test      # Vitest 单元测试
pnpm lint      # ESLint
pnpm typecheck # vue-tsc 全包类型检查
```

## 使用示例

```ts
import { useChat, defineChatAdapter } from '@ai-chat/core'
import { ChatWindow, MessageList, MessageBubble, InputArea } from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'

const adapter = defineChatAdapter({
  async *sendMessage({ messages, signal }) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
      signal,
    })
    // ...按你的流式协议解析并 yield StreamChunk
    yield { type: 'done', content: '' }
  },
})

const chat = useChat(adapter)
```

## 设计决策备忘

- vite lib mode **不会**自动 externalize dependencies——各包运行时依赖已显式写入 `vite.config.ts` 的 `rollupOptions.external`
- shiki v3 的 `codeToHtml` 为异步 API，CodeBlock 组件在 `onMounted`/watch 中异步高亮，未知语言降级纯 `<pre>`
- 未使用 `@mdit/plugin-katex`（运行时 import `node:module` 不可用于浏览器），行内公式为手写 markdown-it 插件；块级 `$$...$$` 由 `segment.ts` 在组件层切分
- 未使用 Pinia：聊天状态为组件级状态，`useChat` 返回 `Ref`，支持同页多实例
- 样式走 CSS Variables（`--ai-chat-*`），零外部 CSS 依赖；不使用 Tailwind

## 已知偏差（对照技术方案）

- 包字段暂缺 `license`（发布前需补充）
- MessageList 未实现虚拟滚动（MVP 先用原生滚动 + 自动滚底）
- Playwright E2E 与 GitHub Actions 发布流水线为后续接入项（CI 骨架已提供 `.github/workflows/ci.yml`）

## 版本发布

Changesets 统一版本号（fixed 组）：`pnpm changeset` → `pnpm release`。
