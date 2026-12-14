<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    streaming?: boolean
    placeholder?: string
  }>(),
  {
    disabled: false,
    streaming: false,
    placeholder: '输入消息，Enter 发送，Shift+Enter 换行',
  },
)

const emit = defineEmits<{
  send: [content: string]
  abort: []
}>()

const draft = ref('')

function submit(): void {
  if (props.disabled || props.streaming) return
  const content = draft.value.trim()
  if (!content) return
  emit('send', content)
  draft.value = ''
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div class="ai-chat-input">
    <div v-if="$slots.prepend" class="ai-chat-input__prepend">
      <slot name="prepend" />
    </div>
    <div class="ai-chat-input__row">
      <textarea
        v-model="draft"
        class="ai-chat-input__textarea"
        :disabled="disabled"
        :placeholder="placeholder"
        rows="1"
        @keydown="onKeydown"
      />
      <button
        v-if="streaming"
        type="button"
        class="ai-chat-input__button ai-chat-input__button--stop"
        @click="emit('abort')"
      >
        停止
      </button>
      <button
        v-else
        type="button"
        class="ai-chat-input__button"
        :disabled="disabled || !draft.trim()"
        @click="submit"
      >
        发送
      </button>
    </div>
  </div>
</template>

<style scoped>
.ai-chat-input {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ai-chat-input__row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.ai-chat-input__textarea {
  flex: 1;
  resize: none;
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: 8px;
  padding: 8px 12px;
  font: inherit;
  font-size: 14px;
  background: var(--ai-chat-input-bg, #ffffff);
  color: inherit;
}

.ai-chat-input__textarea:focus {
  outline: none;
  border-color: var(--ai-chat-accent-color, #3b82f6);
}

.ai-chat-input__textarea:disabled {
  background: var(--ai-chat-muted-bg, #f9fafb);
  cursor: not-allowed;
}

.ai-chat-input__button {
  flex-shrink: 0;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  background: var(--ai-chat-accent-color, #3b82f6);
  color: #ffffff;
}

.ai-chat-input__button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ai-chat-input__button--stop {
  background: var(--ai-chat-danger-color, #ef4444);
}
</style>
