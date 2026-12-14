<script setup lang="ts">
import { computed } from 'vue'
import { renderTex } from './math'

const props = withDefaults(defineProps<{ tex: string; displayMode?: boolean }>(), {
  displayMode: true,
})

const html = computed(() => renderTex(props.tex, props.displayMode))
</script>

<template>
  <div v-if="displayMode" class="ai-chat-latex" v-html="html" />
  <span v-else class="ai-chat-latex ai-chat-latex--inline" v-html="html" />
</template>

<style scoped>
.ai-chat-latex {
  margin: 8px 0;
  overflow-x: auto;
}

.ai-chat-latex--inline {
  display: inline-block;
  margin: 0;
}
</style>
