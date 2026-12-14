# Adapter 适配

`ChatAdapter` 是组件库与 AI 后端之间的唯一契约。实现它即可接入任何后端。

## 接口定义

```ts
interface ChatAdapter {
  sendMessage(options: SendMessageOptions): AsyncGenerator<StreamChunk>
  abort?(requestId: string): void
  getHistory?(options: HistoryOptions): Promise<Message[]>
}

interface SendMessageOptions {
  messages: Message[]
  model?: string
  temperature?: number
  maxTokens?: number
  signal?: AbortSignal
}
```

`sendMessage` 返回 `AsyncGenerator`——天然匹配流式输出，且不绑定任何特定 API 格式。`abort` 是可选的，core 层通过 `AbortSignal` 处理中断。

## StreamChunk

流式输出的最小单元，`type` 区分消息类型：

| type        | 含义           |
| ----------- | -------------- |
| `text`      | 普通文本增量   |
| `tool_call` | Agent 工具调用 |
| `thinking`  | 思维链         |
| `error`     | 错误           |
| `done`      | 结束信号       |

Markdown 和 Agent 组件各自只关注自己关心的 chunk 类型。

## 示例：对接 SSE 后端

```ts
import { defineChatAdapter } from '@ai-chat/core'
import type { ChatAdapter, SendMessageOptions, StreamChunk } from '@ai-chat/core'

const myAdapter: ChatAdapter = defineChatAdapter({
  async *sendMessage({ messages, signal }: SendMessageOptions): AsyncGenerator<StreamChunk> {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal,
    })

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value, { stream: true })
      yield { type: 'text', content: text }
    }

    yield { type: 'done', content: '' }
  },
})
```

## useChat 选项

```ts
const chat = useChat(adapter, {
  initialMessages: [], // 初始消息（如系统提示、历史会话）
  onError: (error) => {}, // 错误回调
  onResponse: (chunk) => {}, // 每个 chunk 的回调（埋点、审计）
  maxHistory: 20, // 发送给 adapter 的历史窗口（含最新用户消息）
})
```

- `send` 时自动追加用户消息与空的 assistant 占位消息，`text` chunk 逐步拼入
- 中断（`abort`）保留已收到的部分内容，不视为错误
- `clear` 清空消息并中断进行中的请求
- 不使用 Pinia——`useChat` 返回 `Ref`，同一页面可创建多个独立对话实例
