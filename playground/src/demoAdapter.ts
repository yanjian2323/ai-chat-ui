import { defineChatAdapter } from '@ai-chat/core'
import type { StreamChunk } from '@ai-chat/core'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** 本地演示 adapter：逐词流式输出 mock 回复，无真实后端 */
export const demoAdapter = defineChatAdapter({
  async *sendMessage({ messages, signal }): AsyncGenerator<StreamChunk> {
    const question = messages[messages.length - 1]?.content ?? ''

    yield { type: 'thinking', content: '正在生成演示回复…' }
    await sleep(300)

    const reply = [
      `收到消息：**${question || '（空）'}**`,
      '',
      '当前为本地 playground，未连接真实后端。组件能力演示：',
      '',
      '1. **Markdown 渲染**：支持 *行内样式* 与列表',
      '2. 代码高亮：',
      '```ts',
      'const chat = useChat(adapter)',
      '```',
      '3. 行内公式：勾股定理 $a^2 + b^2 = c^2$',
    ].join('\n')

    for (const word of reply.split(/(?<=\s)/)) {
      if (signal?.aborted) return
      await sleep(40)
      yield { type: 'text', content: word }
    }

    yield { type: 'done', content: '' }
  },
})
