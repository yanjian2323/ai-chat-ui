<script setup lang="ts">
import { computed } from 'vue'
import CodeBlock from './CodeBlock.vue'
import LatexBlock from './LatexBlock.vue'
import { createMarkdownRenderer } from './renderer'
import { segmentContent } from './segment'

const props = withDefaults(defineProps<{ content: string; breaks?: boolean }>(), {
  breaks: true,
})

const md = computed(() => createMarkdownRenderer({ breaks: props.breaks }))
const segments = computed(() => segmentContent(props.content))
</script>

<template>
  <div class="ai-chat-markdown">
    <template v-for="(seg, i) in segments" :key="i">
      <CodeBlock v-if="seg.kind === 'code'" :code="seg.code" :lang="seg.lang" />
      <LatexBlock v-else-if="seg.kind === 'math'" :tex="seg.tex" display-mode />
      <div v-else class="ai-chat-markdown__text" v-html="md.render(seg.content)" />
    </template>
  </div>
</template>

<style scoped>
.ai-chat-markdown {
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.ai-chat-markdown__text :deep(p) {
  margin: 0 0 8px;
}

.ai-chat-markdown__text :deep(p:last-child) {
  margin-bottom: 0;
}

.ai-chat-markdown__text :deep(pre) {
  margin: 8px 0;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--ai-chat-code-bg, #0d1117);
  color: var(--ai-chat-code-fg, #e6edf3);
  overflow: auto;
}

.ai-chat-markdown__text :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
}

.ai-chat-markdown__text :deep(:not(pre) > code) {
  background: var(--ai-chat-inline-code-bg, #f1f3f5);
  border-radius: 4px;
  padding: 1px 5px;
}

.ai-chat-markdown__text :deep(a) {
  color: var(--ai-chat-accent-color, #3b82f6);
}

.ai-chat-markdown__text :deep(blockquote) {
  margin: 8px 0;
  padding: 4px 12px;
  border-left: 3px solid var(--ai-chat-border-color, #e5e7eb);
  color: var(--ai-chat-muted-color, #6b7280);
}

.ai-chat-markdown__text :deep(table) {
  border-collapse: collapse;
  margin: 8px 0;
}

.ai-chat-markdown__text :deep(th),
.ai-chat-markdown__text :deep(td) {
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  padding: 4px 10px;
}
</style>
