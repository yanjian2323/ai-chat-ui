<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { Message } from '@ai-chat/core'

const props = defineProps<{ messages: Message[] }>()

const root = ref<HTMLElement | null>(null)

// 新消息 / 流式更新时自动滚动到底部
watch(
  () => props.messages.map((m) => m.content.length),
  async () => {
    await nextTick()
    if (root.value) root.value.scrollTop = root.value.scrollHeight
  },
  { deep: true },
)
</script>

<template>
  <div ref="root" class="ai-chat-message-list">
    <div v-if="messages.length === 0" class="ai-chat-message-list__empty">
      <slot name="empty">暂无消息</slot>
    </div>
    <template v-else>
      <div v-for="message in messages" :key="message.id" class="ai-chat-message-list__item">
        <slot :message="message" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.ai-chat-message-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: var(--ai-chat-list-padding, 16px);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ai-chat-message-list__empty {
  margin: auto;
  color: var(--ai-chat-muted-color, #9ca3af);
  font-size: 14px;
}
</style>
