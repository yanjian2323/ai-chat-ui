<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@ai-chat/core'

const props = defineProps<{ message: Message }>()

const timeText = computed(() => {
  const d = props.message.createdAt
  return d instanceof Date ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
})
</script>

<template>
  <div class="ai-chat-bubble" :class="`ai-chat-bubble--${message.role}`">
    <div v-if="$slots.avatar" class="ai-chat-bubble__avatar">
      <slot name="avatar" :message="message" />
    </div>
    <div class="ai-chat-bubble__main">
      <div class="ai-chat-bubble__content">
        <!-- 默认渲染纯文本；富文本场景可通过 default slot 覆盖 -->
        <slot>{{ message.content }}</slot>
      </div>
      <div v-if="$slots.actions || timeText" class="ai-chat-bubble__meta">
        <slot name="actions" :message="message" />
        <span v-if="timeText" class="ai-chat-bubble__time">{{ timeText }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-chat-bubble {
  display: flex;
  gap: 8px;
  max-width: 100%;
}

.ai-chat-bubble--user {
  flex-direction: row-reverse;
}

.ai-chat-bubble__avatar {
  flex-shrink: 0;
}

.ai-chat-bubble__main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  align-items: flex-start;
}

.ai-chat-bubble--user .ai-chat-bubble__main {
  align-items: flex-end;
}

.ai-chat-bubble__content {
  padding: 8px 12px;
  border-radius: var(--ai-chat-bubble-radius, 12px);
  background: var(--ai-chat-assistant-bubble-bg, #f3f4f6);
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.6;
}

.ai-chat-bubble--user .ai-chat-bubble__content {
  background: var(--ai-chat-user-bubble-bg, #3b82f6);
  color: #ffffff;
}

.ai-chat-bubble__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ai-chat-muted-color, #9ca3af);
}
</style>
