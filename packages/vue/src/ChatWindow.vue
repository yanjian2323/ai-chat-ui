<script setup lang="ts">
withDefaults(defineProps<{ height?: string }>(), { height: '480px' })
</script>

<template>
  <div class="ai-chat-window" :style="{ '--ai-chat-height': height }">
    <div class="ai-chat-window__body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="ai-chat-window__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.ai-chat-window {
  display: flex;
  flex-direction: column;
  height: var(--ai-chat-height, 480px);
  background: var(--ai-chat-bg, #ffffff);
  color: var(--ai-chat-text-color, #1f2937);
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: var(--ai-chat-radius, 12px);
  overflow: hidden;
  font-family: inherit;
}

.ai-chat-window__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.ai-chat-window__footer {
  flex-shrink: 0;
  border-top: 1px solid var(--ai-chat-border-color, #e5e7eb);
}
</style>
