import type { ChatAdapter } from '../types'

/**
 * 类型安全的 ChatAdapter 定义辅助函数。
 *
 * @example
 * ```ts
 * const adapter = defineChatAdapter({
 *   async *sendMessage({ messages, signal }) {
 *     // 请求后端并 yield StreamChunk
 *   },
 * })
 * ```
 */
export function defineChatAdapter(adapter: ChatAdapter): ChatAdapter {
  return adapter
}
