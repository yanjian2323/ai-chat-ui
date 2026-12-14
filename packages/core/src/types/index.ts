import type { Ref } from 'vue'

export type Role = 'user' | 'assistant' | 'system'

export interface Attachment {
  type: 'image' | 'file' | 'audio'
  url: string
  name: string
  mimeType: string
  size?: number
}

export interface Message {
  id: string
  role: Role
  content: string
  attachments?: Attachment[]
  metadata?: Record<string, unknown>
  createdAt: Date
}

export type StreamChunkType = 'text' | 'tool_call' | 'thinking' | 'error' | 'done'

export interface StreamChunk {
  type: StreamChunkType
  content: string
  metadata?: Record<string, unknown>
}

export interface SendMessageOptions {
  messages: Message[]
  model?: string
  temperature?: number
  maxTokens?: number
  signal?: AbortSignal
}

export interface HistoryOptions {
  limit?: number
  before?: string
}

export interface ChatAdapter {
  sendMessage(options: SendMessageOptions): AsyncGenerator<StreamChunk, void, unknown>
  abort?(requestId: string): void
  getHistory?(options: HistoryOptions): Promise<Message[]>
}

export interface ChatOptions {
  initialMessages?: Message[]
  onError?: (error: Error) => void
  onResponse?: (chunk: StreamChunk) => void
  maxHistory?: number
}

export interface ChatState {
  messages: Ref<Message[]>
  isStreaming: Ref<boolean>
  error: Ref<Error | null>
  send: (content: string, attachments?: Attachment[]) => Promise<void>
  abort: () => void
  clear: () => void
}
