<script setup lang="ts">
import { useChat } from '@ai-chat/core'
import type { ChatAdapter, StreamChunk } from '@ai-chat/core'
import { MarkdownRenderer } from '@ai-chat/markdown'
import { ChatWindow, InputArea, MessageBubble, MessageList } from '@ai-chat/vue'

/** 文档站演示 adapter：逐字流式输出固定回复，支持中断 */
const demoAdapter: ChatAdapter = {
  async *sendMessage({ messages, signal }): AsyncGenerator<StreamChunk> {
    const question = messages[messages.length - 1]?.content ?? ''
    const reply = [
      `你发送了：**${question}**`,
      '',
      '这是文档站的演示 adapter。组件库支持 **Markdown**、代码块：',
      '```ts',
      'const adapter = defineChatAdapter({ /* 对接你的后端 */ })',
      '```',
      '以及行内公式 $E=mc^2$。',
    ].join('\n')

    for (const ch of reply) {
      if (signal?.aborted) return
      await new Promise((resolve) => setTimeout(resolve, 15))
      yield { type: 'text', content: ch }
    }
    yield { type: 'done', content: '' }
  },
}

const { messages, isStreaming, send, abort } = useChat(demoAdapter)
</script>

<template>
  <ChatWindow height="420px">
    <MessageList :messages="messages">
      <template #default="{ message }">
        <MessageBubble :message="message">
          <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
          <template v-else>{{ message.content }}</template>
        </MessageBubble>
      </template>
    </MessageList>
    <template #footer>
      <InputArea :disabled="isStreaming" :streaming="isStreaming" @send="send" @abort="abort" />
    </template>
  </ChatWindow>
</template>
