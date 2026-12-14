import { reactive, ref } from 'vue'
import type { Attachment, ChatAdapter, ChatOptions, ChatState, Message } from '../types'
import { generateId } from '../utils/id'

/**
 * 聊天状态 composable：驱动一个 ChatAdapter，管理消息列表与流式输出。
 *
 * - 发送时先追加用户消息，再追加一条空的 assistant 消息接收流式内容
 * - `text` chunk 追加到 assistant 消息；`error` chunk 抛出为错误
 * - 通过 AbortSignal 实现中断；中断保留已收到的部分内容，不算错误
 * - `maxHistory` 限制发送给 adapter 的历史条数（含刚发送的用户消息）
 */
export function useChat(adapter: ChatAdapter, options: ChatOptions = {}): ChatState {
  const messages = ref<Message[]>([...(options.initialMessages ?? [])])
  const isStreaming = ref(false)
  const error = ref<Error | null>(null)
  let controller: AbortController | null = null

  async function send(content: string, attachments?: Attachment[]): Promise<void> {
    if (isStreaming.value) return
    const trimmed = content.trim()
    if (!trimmed && !(attachments && attachments.length > 0)) return

    error.value = null

    messages.value.push({
      id: generateId(),
      role: 'user',
      content: trimmed,
      attachments: attachments ? [...attachments] : undefined,
      createdAt: new Date(),
    })

    const assistant = reactive<Message>({
      id: generateId(),
      role: 'assistant',
      content: '',
      createdAt: new Date(),
    })
    messages.value.push(assistant)

    controller = new AbortController()
    isStreaming.value = true

    try {
      const history = options.maxHistory
        ? messages.value.slice(0, -1).slice(-options.maxHistory)
        : messages.value.slice(0, -1)

      for await (const chunk of adapter.sendMessage({
        messages: history,
        signal: controller.signal,
      })) {
        options.onResponse?.(chunk)
        if (chunk.type === 'text') {
          assistant.content += chunk.content
        } else if (chunk.type === 'error') {
          throw new Error(chunk.content || 'Unknown stream error')
        } else if (chunk.type === 'done') {
          break
        }
      }
    } catch (e) {
      // 中断不算错误：保留已收到的部分内容
      if (!controller.signal.aborted) {
        const err = e instanceof Error ? e : new Error(String(e))
        error.value = err
        options.onError?.(err)
        if (!assistant.content) {
          const index = messages.value.findIndex((m) => m.id === assistant.id)
          if (index !== -1) messages.value.splice(index, 1)
        }
      }
    } finally {
      isStreaming.value = false
      controller = null
    }
  }

  function abort(): void {
    controller?.abort()
  }

  function clear(): void {
    controller?.abort()
    messages.value = []
    error.value = null
  }

  return { messages, isStreaming, error, send, abort, clear }
}
