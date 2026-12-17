<script setup lang="ts">
import { Check, Copy } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'

defineProps<{
  code?: string
  language?: string
  filename?: string
  highlights?: number[]
  meta?: string
  class?: string
}>()

const { copied, copy } = useCopyText()
</script>

<template>
  <div class="relative group my-5">
    <Button
      v-if="code"
      type="button"
      variant="ghost"
      size="icon-sm"
      :aria-label="copied ? 'Code copied' : 'Copy code'"
      class="absolute top-2 right-2 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
      @click="copy(code, 'code')"
    >
      <Check v-if="copied" class="size-4" />
      <Copy v-else class="size-4" />
    </Button>
    <div :class="[$props.class, 'font-mono text-sm/6 border border-border bg-muted rounded-md pl-4 pr-12 py-3 overflow-x-auto [&_pre]:whitespace-pre-wrap [&_pre]:wrap-anywhere']">
      <slot />
    </div>
  </div>
</template>

<style scoped>
:deep(.shiki span.line) {
  display: block;
}

:deep(.shiki span.line.highlight) {
  margin: 0 -1rem;
  padding: 0 1rem;
  background-color: var(--color-muted);
}
</style>
