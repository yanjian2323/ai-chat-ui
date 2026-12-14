<script setup lang="ts">
/**
 * 示例 Button 组件（playground 本地演示用，不属于组件库正式 API）。
 * 演示用途：展示 PR 协作流程的最小功能单元。
 */
withDefaults(
  defineProps<{
    /** 按钮类型：default 描边 / primary 主题色 / danger 危险操作 */
    type?: 'default' | 'primary' | 'danger'
    /** 尺寸：sm 紧凑 / md 常规 */
    size?: 'sm' | 'md'
    disabled?: boolean
  }>(),
  { type: 'default', size: 'md', disabled: false },
)

defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    class="demo-button"
    :class="[`demo-button--${type}`, `demo-button--${size}`]"
    :disabled="disabled"
    type="button"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.demo-button {
  border: 1px solid var(--ai-chat-border-color, #d1d5db);
  border-radius: 8px;
  padding: var(--ai-chat-button-padding, 6px 14px);
  font-size: 14px;
  line-height: 1.4;
  background: var(--ai-chat-bg-color, #fff);
  color: var(--ai-chat-text-color, #374151);
  cursor: pointer;
  transition:
    background 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease,
    opacity 0.15s ease;
}

.demo-button--sm {
  padding: 4px 10px;
  font-size: 13px;
}

.demo-button--default:hover:not(:disabled) {
  background: var(--ai-chat-muted-bg-color, #f3f4f6);
}

.demo-button--primary {
  border-color: transparent;
  background: var(--ai-chat-primary-color, #4f46e5);
  color: #fff;
}

.demo-button--primary:hover:not(:disabled) {
  background: var(--ai-chat-primary-color-hover, #4338ca);
}

.demo-button--danger {
  border-color: transparent;
  background: var(--ai-chat-danger-color, #ef4444);
  color: #fff;
}

.demo-button--danger:hover:not(:disabled) {
  background: var(--ai-chat-danger-color-hover, #dc2626);
}

.demo-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
