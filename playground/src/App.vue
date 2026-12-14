<script setup lang="ts">
import { useChat } from '@ai-chat/core'
import { MarkdownRenderer } from '@ai-chat/markdown'
import { ChatWindow, InputArea, MessageBubble, MessageList } from '@ai-chat/vue'
import { demoAdapter } from './demoAdapter'

const { messages, isStreaming, error, send, abort, clear } = useChat(demoAdapter)
</script>

<template>
  <main class="page">
    <header class="page__header">
      <h1>AI Chat UI Playground</h1>
      <button class="page__clear" type="button" @click="clear">清空对话</button>
    </header>

    <ChatWindow height="560px">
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

    <p v-if="error" class="page__error">出错了：{{ error.message }}</p>
  </main>
</template>

<style>
body {
  margin: 0;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #f6f7f9;
}

.page {
  max-width: 720px;
  margin: 40px auto;
  padding: 0 16px;
}

.page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page__clear {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 6px 14px;
  background: #fff;
  cursor: pointer;
}

.page__error {
  color: #ef4444;
}
</style>
