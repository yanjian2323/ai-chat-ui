<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { codeToHtml } from 'shiki'

const props = withDefaults(defineProps<{ code: string; lang?: string }>(), { lang: 'text' })

const html = ref('')
const failed = ref(false)

async function highlight(): Promise<void> {
  try {
    // shiki v3 的 codeToHtml 是异步 API（无同步捆绑版本）
    html.value = await codeToHtml(props.code, {
      lang: props.lang || 'text',
      themes: { light: 'github-light', dark: 'github-dark' },
    })
    failed.value = false
  } catch {
    // 未知语言等异常时降级为纯 <pre>，模板插值自动转义内容
    html.value = ''
    failed.value = true
  }
}

onMounted(highlight)
watch(() => [props.code, props.lang], highlight)
</script>

<template>
  <div v-if="!failed" class="ai-chat-code-block" v-html="html" />
  <pre v-else class="ai-chat-code-block ai-chat-code-block--plain"><code>{{ code }}</code></pre>
</template>

<style scoped>
.ai-chat-code-block {
  position: relative;
  margin: 8px 0;
  border-radius: 8px;
  overflow: auto;
  font-size: 13px;
  line-height: 1.6;
}

.ai-chat-code-block :deep(pre) {
  margin: 0;
  padding: 12px 16px;
}

.ai-chat-code-block--plain {
  margin: 8px 0;
  padding: 12px 16px;
  background: var(--ai-chat-code-bg, #0d1117);
  color: var(--ai-chat-code-fg, #e6edf3);
}
</style>
