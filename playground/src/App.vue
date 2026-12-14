<script setup lang="ts">
import { ref } from 'vue'
import { useChat } from '@ai-chat/core'
import { MarkdownRenderer } from '@ai-chat/markdown'
import { ChatWindow, InputArea, MessageBubble, MessageList } from '@ai-chat/vue'
import DemoButton from './components/Button.vue'
import { demoAdapter } from './demoAdapter'

const { messages, isStreaming, error, send, abort, clear } = useChat(demoAdapter)
const clickCount = ref(0)
</script>

<template>
  <main class="page">
    <header class="page__header">
      <h1>AI Chat UI Playground</h1>
      <DemoButton size="sm" @click="clear">清空对话</DemoButton>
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

    <section class="page__demo">
      <h2>Button 组件示例</h2>
      <div class="page__demo-row">
        <DemoButton>默认按钮</DemoButton>
        <DemoButton type="primary">主要按钮</DemoButton>
        <DemoButton type="danger">危险按钮</DemoButton>
        <DemoButton type="primary" size="sm">小尺寸</DemoButton>
        <DemoButton type="primary" disabled>禁用状态</DemoButton>
        <DemoButton type="primary" @click="clickCount++">点击计数：{{ clickCount }}</DemoButton>
      </div>
    </section>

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

.page__demo {
  margin-top: 24px;
}

.page__demo h2 {
  font-size: 16px;
  margin: 0 0 12px;
}

.page__demo-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.page__error {
  color: #ef4444;
}
</style>
