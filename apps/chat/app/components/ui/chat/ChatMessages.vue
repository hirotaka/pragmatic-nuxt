<script setup lang="ts" generic="Message extends UIMessage">
import type { HTMLAttributes } from 'vue'
import type { UIMessage } from 'ai'
import { ArrowDown } from 'lucide-vue-next'
import type { ChatMessageAction } from './ChatMessage.vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const props = withDefaults(defineProps<{
  messages?: Message[]
  status?: 'ready' | 'streaming' | 'submitted' | 'error'
  shouldAutoScroll?: boolean
  assistant?: { actions?: ChatMessageAction[] | ((message: UIMessage) => ChatMessageAction[]) }
  class?: HTMLAttributes['class']
}>(), {
  messages: () => [],
  status: 'ready'
})

function actionsFor(message: UIMessage) {
  const actions = props.assistant?.actions
  return typeof actions === 'function' ? actions(message) : actions
}

const containerRef = ref<HTMLElement>()
const showScrollToBottom = ref(false)
const userScrolledUp = ref(false)

function getScrollParent(el: HTMLElement | null): HTMLElement {
  while (el) {
    const { overflow, overflowY } = getComputedStyle(el)
    if (/(auto|scroll)/.test(overflow + overflowY)) return el
    el = el.parentElement
  }
  return document.documentElement
}

let scrollParent: HTMLElement | null = null
let observer: ResizeObserver | undefined

function checkScroll() {
  if (!scrollParent) return
  const { scrollTop, scrollHeight, clientHeight } = scrollParent
  const distanceFromBottom = scrollHeight - scrollTop - clientHeight
  userScrolledUp.value = distanceFromBottom > 100
  showScrollToBottom.value = distanceFromBottom > 200
}

function scrollToBottom() {
  if (!scrollParent) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  scrollParent.scrollTo({ top: scrollParent.scrollHeight, behavior: reducedMotion ? 'instant' : 'smooth' })
}

onMounted(() => {
  if (!containerRef.value) return
  const viewport = getScrollParent(containerRef.value)
  scrollParent = viewport
  viewport.addEventListener('scroll', checkScroll, { passive: true })

  // Streaming grows the transcript; editing a multiline draft shrinks its viewport.
  observer = new ResizeObserver(() => {
    if (!props.shouldAutoScroll) return
    if (!userScrolledUp.value) viewport.scrollTop = viewport.scrollHeight
    checkScroll()
  })
  observer.observe(containerRef.value)
  observer.observe(viewport)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  scrollParent?.removeEventListener('scroll', checkScroll)
})
</script>

<template>
  <div
    ref="containerRef"
    data-slot="chat-messages"
    :class="cn('relative flex flex-col gap-4', props.class)"
  >
    <!-- AI SDK Vue replaces the streaming message but retains previous message objects. -->
    <ChatMessage
      v-for="(message, index) in messages"
      :id="message.id"
      :key="message.id"
      v-memo="[message, message.role === 'assistant' ? assistant : undefined]"
      :role="(message.role as 'user' | 'assistant')"
      :parts="message.parts"
      :side="message.role === 'user' ? 'right' : 'left'"
      :actions="message.role === 'assistant' ? actionsFor(message) : undefined"
    >
      <template v-if="$slots.content" #content="slotProps">
        <slot
          name="content"
          :message="message"
          :index="index"
          v-bind="slotProps"
        />
      </template>
    </ChatMessage>

    <div v-if="status === 'submitted'" class="flex items-center gap-1 text-muted-foreground">
      <slot name="indicator">
        <span aria-hidden="true" class="inline-flex gap-1">
          <span class="size-1.5 motion-safe:animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
          <span class="size-1.5 motion-safe:animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
          <span class="size-1.5 motion-safe:animate-bounce rounded-full bg-current" />
        </span>
      </slot>
    </div>

    <div
      v-if="shouldAutoScroll"
      class="sticky bottom-2 h-0 self-center"
    >
      <Button
        v-if="showScrollToBottom"
        variant="outline"
        size="icon-sm"
        aria-label="Scroll to bottom"
        class="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full shadow-md"
        @click="scrollToBottom"
      >
        <ArrowDown class="size-4" />
      </Button>
    </div>
  </div>
</template>
