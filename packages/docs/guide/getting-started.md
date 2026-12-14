# 快速开始

## 安装

```bash
pnpm add @ai-chat/vue @ai-chat/core
# 富文本渲染（Markdown / 代码高亮 / LaTeX）
pnpm add @ai-chat/markdown
```

## 基本用法

实现一个 `ChatAdapter`，把 `useChat` 与 UI 组件组合起来：

```vue
<script setup lang="ts">
import { useChat } from '@ai-chat/core'
import { ChatWindow, MessageList, MessageBubble, InputArea } from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'
import { myAdapter } from './adapter'

const { messages, isStreaming, send, abort } = useChat(myAdapter)
</script>

<template>
  <ChatWindow>
    <MessageList :messages="messages">
      <template #default="{ message }">
        <MessageBubble :message="message">
          <MarkdownRenderer :content="message.content" />
        </MessageBubble>
      </template>
    </MessageList>
    <template #footer>
      <InputArea :disabled="isStreaming" :streaming="isStreaming" @send="send" @abort="abort" />
    </template>
  </ChatWindow>
</template>
```

## 引入样式

组件样式通过 CSS Variables 提供主题定制能力，默认样式按需引入：

```ts
import '@ai-chat/vue/style.css'
import '@ai-chat/markdown/style.css'
```

## 主题定制

覆盖全局 CSS Variables 即可完成换肤，无需任何 CSS 框架：

```css
:root {
  --ai-chat-bg: #111827;
  --ai-chat-text-color: #f9fafb;
  --ai-chat-bubble-radius: 16px;
  --ai-chat-user-bubble-bg: #10b981;
  --ai-chat-accent-color: #10b981;
}
```

## 架构

```
用户代码
  ↓
<ChatWindow> 等 UI 组件        ← 组件层（@ai-chat/vue）
  ↓
useChat() composable           ← 逻辑层（@ai-chat/core）
  ↓
ChatAdapter 接口               ← 抽象层（@ai-chat/core）
  ↓
用户自定义实现 / 内置适配器     ← 适配层（用户代码）
```
