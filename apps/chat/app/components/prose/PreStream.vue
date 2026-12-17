<script setup lang="ts">
import type { Highlighter } from 'shiki'
import { ShikiCachedRenderer } from 'shiki-stream/vue'
import { useColorMode } from '@vueuse/core'

const props = defineProps<{
  code: string
  language: string
  class?: string
  meta?: string
}>()
const mode = useColorMode()
// MDC appends a newline to the code body, not the Markdown fence.
const code = computed(() => props.code.replace(/\n$/, ''))
const highlighter = shallowRef<Highlighter>()
const lang = computed(() => {
  const name = props.language.toLowerCase()
  return highlighter.value?.getLoadedLanguages().includes(name) ? name : undefined
})
onMounted(async () => {
  highlighter.value = await useHighlighter()
})

// ShikiCachedRenderer only appends. A closing fence can shorten the parsed body.
const revision = ref(0)
watch(code, (current, previous) => {
  if (!current.startsWith(previous)) revision.value++
})
</script>

<template>
  <ProsePre v-bind="props" :code="code">
    <ShikiCachedRenderer
      v-if="highlighter && lang"
      :key="`${lang}-${mode}-${revision}`"
      :highlighter="highlighter"
      :code="code"
      :lang="lang"
      :theme="mode === 'dark' ? 'material-theme-palenight' : 'material-theme-lighter'"
    />
    <pre v-else><code>{{ code }}</code></pre>
  </ProsePre>
</template>
