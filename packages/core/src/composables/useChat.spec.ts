import { describe, expect, it, vi } from 'vitest'
import { useChat } from './useChat'
import type { Attachment, ChatAdapter, Message, StreamChunk } from '../types'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function streamAdapter(
  chunks: StreamChunk[],
  options: { delay?: number; capture?: (messages: Message[]) => void } = {},
): ChatAdapter {
  const { delay = 0, capture } = options
  return {
    async *sendMessage({ messages, signal }) {
      capture?.(messages)
      for (const chunk of chunks) {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
        if (delay) await sleep(delay)
        yield chunk
      }
    },
  }
}

describe('useChat', () => {
  it('流式发送：追加用户消息与 assistant 消息，text chunk 逐步拼接', async () => {
    const adapter = streamAdapter([
      { type: 'text', content: 'Hello' },
      { type: 'text', content: ' world' },
      { type: 'done', content: '' },
    ])
    const chat = useChat(adapter)

    const promise = chat.send('hi')
    expect(chat.messages.value).toHaveLength(2) // user + assistant 占位

    await promise

    expect(chat.messages.value).toHaveLength(2)
    expect(chat.messages.value[0]?.role).toBe('user')
    expect(chat.messages.value[0]?.content).toBe('hi')
    expect(chat.messages.value[1]?.role).toBe('assistant')
    expect(chat.messages.value[1]?.content).toBe('Hello world')
    expect(chat.isStreaming.value).toBe(false)
    expect(chat.error.value).toBeNull()
  })

  it('onResponse 收到每个 chunk', async () => {
    const chunks: StreamChunk[] = [
      { type: 'text', content: 'a' },
      { type: 'thinking', content: 'reasoning' },
      { type: 'done', content: '' },
    ]
    const onResponse = vi.fn()
    const chat = useChat(streamAdapter(chunks), { onResponse })

    await chat.send('hi')

    expect(onResponse).toHaveBeenCalledTimes(3)
    expect(chat.messages.value[1]?.content).toBe('a')
  })

  it('error chunk 触发 onError 并写入 error', async () => {
    const onError = vi.fn()
    const chat = useChat(streamAdapter([{ type: 'error', content: 'boom' }]), { onError })

    await chat.send('hi')

    expect(chat.error.value).toBeInstanceOf(Error)
    expect(chat.error.value?.message).toBe('boom')
    expect(onError).toHaveBeenCalledOnce()
    expect(chat.isStreaming.value).toBe(false)
  })

  it('adapter 抛错时移除空的 assistant 占位消息', async () => {
    const broken: ChatAdapter = {
      async *sendMessage() {
        yield { type: 'text', content: '' }
        throw new Error('network down')
      },
    }
    const chat = useChat(broken)

    await chat.send('hi')

    expect(chat.error.value?.message).toBe('network down')
    expect(chat.messages.value).toHaveLength(1) // 只剩用户消息
    expect(chat.messages.value[0]?.role).toBe('user')
  })

  it('abort 中断流式输出，保留部分内容且不算错误', async () => {
    // 用 gate 保证第二个 chunk 不会在 abort 生效前被消费（消除竞态）
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    const gated: ChatAdapter = {
      async *sendMessage({ signal }) {
        yield { type: 'text', content: 'Hello' }
        await gate
        if (signal?.aborted) return
        yield { type: 'text', content: ' world' }
      },
    }
    const chat = useChat(gated)

    const promise = chat.send('hi')
    await vi.waitFor(() => {
      expect(chat.messages.value[1]?.content).toBe('Hello')
    })

    chat.abort()
    release()
    await promise

    expect(chat.isStreaming.value).toBe(false)
    expect(chat.messages.value[1]?.content).toBe('Hello') // 部分内容保留
    expect(chat.error.value).toBeNull()
  })

  it('clear 清空消息并中断进行中的请求', async () => {
    const adapter = streamAdapter([{ type: 'text', content: 'x' }], { delay: 20 })
    const chat = useChat(adapter, {
      initialMessages: [{ id: 'm0', role: 'system', content: 'sys', createdAt: new Date() }],
    })

    const promise = chat.send('hi')
    chat.clear()
    await promise

    expect(chat.messages.value).toHaveLength(0)
    expect(chat.error.value).toBeNull()
    expect(chat.isStreaming.value).toBe(false)
  })

  it('maxHistory 限制发送给 adapter 的历史条数（含最新用户消息）', async () => {
    let received: Message[] = []
    const adapter = streamAdapter([{ type: 'done', content: '' }], {
      capture: (m) => (received = m),
    })
    const chat = useChat(adapter, { maxHistory: 2 })

    await chat.send('first')
    await chat.send('second')

    expect(received).toHaveLength(2)
    expect(received[1]?.content).toBe('second')
    // 完整消息列表不受影响
    expect(chat.messages.value).toHaveLength(4)
  })

  it('流式进行中重复 send 被忽略', async () => {
    const adapter = streamAdapter([{ type: 'text', content: 'x' }], { delay: 20 })
    const chat = useChat(adapter)

    const first = chat.send('one')
    const second = chat.send('two')
    await Promise.all([first, second])

    const userMessages = chat.messages.value.filter((m) => m.role === 'user')
    expect(userMessages).toHaveLength(1)
    expect(userMessages[0]?.content).toBe('one')
  })

  it('attachments 随用户消息传递给 adapter', async () => {
    let received: Message[] = []
    const adapter = streamAdapter([{ type: 'done', content: '' }], {
      capture: (m) => (received = m),
    })
    const chat = useChat(adapter)
    const attachment: Attachment = {
      type: 'image',
      url: 'https://example.com/a.png',
      name: 'a.png',
      mimeType: 'image/png',
      size: 123,
    }

    await chat.send('look', [attachment])

    expect(received[0]?.attachments).toHaveLength(1)
    expect(received[0]?.attachments?.[0]?.name).toBe('a.png')
  })

  it('空内容且无附件的 send 不产生消息', async () => {
    const chat = useChat(streamAdapter([{ type: 'done', content: '' }]))

    await chat.send('   ')

    expect(chat.messages.value).toHaveLength(0)
  })
})
