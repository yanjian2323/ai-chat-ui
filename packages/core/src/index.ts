// 类型
export type {
  Role,
  Attachment,
  Message,
  StreamChunkType,
  StreamChunk,
  SendMessageOptions,
  HistoryOptions,
  ChatAdapter,
  ChatOptions,
  ChatState,
} from './types'

// Adapter
export { defineChatAdapter } from './adapter'

// Composables
export { useChat } from './composables/useChat'

// Utils
export { generateId } from './utils/id'
