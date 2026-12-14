<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import type { StreamChunk } from '@ai-chat/core'

const props = defineProps<{ stream: AsyncIterable<StreamChunk> }>()

const emit = defineEmits<{
  done: []
  error: [error: Error]
}>()

const text = ref('')
let current: AsyncIterator<StreamChunk> | null = null

async function consume(iterable: AsyncIterable<StreamChunk>): Promise<void> {
  const iterator = iterable[Symbol.asyncIterator]()
  current = iterator
  try {
    while (true) {
      const { done, value } = await iterator.next()
      if (done || current !== iterator) break
      if (value.type === 'text') {
        text.value += value.content
      } else if (value.type === 'done') {
        break
      }
    }
    if (current === iterator) emit('done')
  } catch (e) {
    if (current === iterator) emit('error', e instanceof Error ? e : new Error(String(e)))
  } finally {
    if (current === iterator) current = null
  }
}

watch(
  () => props.stream,
  (stream) => {
    text.value = ''
    void consume(stream)
  },
  { immediate: true },
)

onBeforeUnmount(async () => {
  const iterator = current
  current = null
  await iterator?.return?.()
})
</script>

<template>
  <div class="ai-chat-stream-text">{{ text }}</div>
</template>

<style scoped>
.ai-chat-stream-text {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.6;
}
</style>
