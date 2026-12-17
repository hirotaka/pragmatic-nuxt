<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import type { UIMessage } from 'ai'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export interface ChatMessageAction {
  label: string
  icon: Component
  onClick?: (e: MouseEvent, message: UIMessage) => void
}

const props = withDefaults(defineProps<{
  id?: string
  role?: 'user' | 'assistant' | 'system'
  parts?: UIMessage['parts']
  side?: 'left' | 'right'
  actions?: ChatMessageAction[]
  class?: HTMLAttributes['class']
}>(), {
  side: 'left',
  actions: () => []
})

function handleAction(e: MouseEvent, action: ChatMessageAction) {
  if (!props.id || !props.role || !props.parts) return
  action.onClick?.(e, { id: props.id, role: props.role, parts: props.parts } as UIMessage)
}
</script>

<template>
  <div
    data-slot="chat-message"
    role="group"
    :aria-label="role === 'user' ? 'Your message' : 'Assistant response'"
    :class="cn(
      'group flex gap-3',
      side === 'right' ? 'flex-row-reverse' : 'flex-row',
      props.class
    )"
  >
    <div v-if="$slots.leading" class="shrink-0">
      <slot name="leading" />
    </div>

    <div :class="cn('flex min-w-0 flex-col gap-1', side === 'right' ? 'items-end' : 'items-start')">
      <div :class="cn('max-w-[min(100%,80ch)] space-y-2 wrap-anywhere', side === 'right' && 'bg-muted rounded-xl px-4 py-2.5')">
        <slot
          :id="id"
          name="content"
          :role="role"
          :parts="parts"
        >
          <template v-for="(part, index) in parts" :key="`${id}-${part.type}-${index}`">
            <p v-if="part.type === 'text'" class="whitespace-pre-wrap">
              {{ part.text }}
            </p>
          </template>
        </slot>
      </div>

      <div
        v-if="actions.length > 0"
        class="flex gap-0.5 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-within:opacity-100"
      >
        <TooltipProvider>
          <Tooltip v-for="(action, index) in actions" :key="index">
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                :aria-label="action.label"
                @click="handleAction($event, action)"
              >
                <component :is="action.icon" class="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {{ action.label }}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  </div>
</template>
