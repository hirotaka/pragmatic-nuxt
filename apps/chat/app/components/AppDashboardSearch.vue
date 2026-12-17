<script setup lang="ts">
import { useColorMode } from '@vueuse/core'
import { MessageCircle, Monitor, Moon, Search, SquarePen, Sun } from 'lucide-vue-next'
import { ComboboxContent, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxLabel, ComboboxRoot, useFilter } from 'reka-ui'
import type { ChatGroup } from '@/composables/useChatGroups'
import { useSidebar } from '@/components/ui/sidebar/utils'

interface SearchItem {
  id: string
  label: string
  icon: Component
  detail?: string
  select: () => void
}

const props = defineProps<{ groups: ChatGroup[], historyUnavailable: boolean }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ closeAutoFocus: [] }>()
const { setOpenMobile } = useSidebar()
const mode = useColorMode()
const query = ref('')
const { contains } = useFilter({ sensitivity: 'base' })
const search = useTemplateRef('search')

const themeOptions = [
  { value: 'auto', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon }
] as const

watch(open, (visible) => {
  if (visible) setOpenMobile(false)
  else query.value = ''
})

const commands = computed<{ label: string, items: SearchItem[] }[]>(() => {
  const counts = new Map<string, number>()
  for (const group of props.groups) {
    for (const { label } of group.items) counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'medium' })

  return [
    {
      label: 'Links',
      items: [{ id: 'new-chat', label: 'New chat', icon: SquarePen, select: () => navigateTo('/') }]
    },
    ...props.groups.map(group => ({
      label: group.label,
      items: group.items.map(chat => ({
        id: `chat-${chat.id}`,
        label: chat.label,
        icon: MessageCircle,
        detail: counts.get(chat.label) === 1 ? '' : date.format(new Date(chat.createdAt)),
        select: () => navigateTo(`/chat/${chat.id}`)
      }))
    })),
    {
      label: 'Theme',
      items: themeOptions.map(theme => ({
        id: `theme-${theme.value}`,
        label: theme.label,
        icon: theme.icon,
        select: () => { mode.value = theme.value }
      }))
    }
  ]
})

// Titles can change while the dialog is open. Search the current label, not a mounted DOM snapshot.
const results = computed(() => {
  const term = query.value.trim()
  if (!term) return commands.value
  return commands.value.map(group => ({
    label: group.label,
    items: group.items.filter(item => contains(item.label, term))
  })).filter(group => group.items.length)
})

watch(() => props.groups, () => {
  if (open.value && !search.value?.highlightedElement) search.value?.highlightFirstItem?.()
}, { flush: 'post' })

function select(item: SearchItem) {
  open.value = false
  item.select()
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="overflow-hidden p-0" @close-auto-focus="emit('closeAutoFocus')">
      <DialogHeader class="sr-only">
        <DialogTitle>Search chats</DialogTitle>
        <DialogDescription>Find a chat by title, start a new chat, or change the theme.</DialogDescription>
      </DialogHeader>
      <ComboboxRoot
        ref="search"
        :open="true"
        ignore-filter
        :reset-search-term-on-blur="false"
      >
        <div class="flex h-12 items-center gap-2 border-b pl-3 pr-12">
          <Search class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <ComboboxInput
            v-model="query"
            auto-focus
            aria-label="Search chats by title or command"
            placeholder="Search chats..."
            class="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
          />
        </div>
        <ComboboxContent class="max-h-[min(60dvh,300px)] overflow-y-auto" @escape-key-down="open = false">
          <p v-if="historyUnavailable" role="status" class="px-3 py-2 text-sm text-muted-foreground">
            Chat history is unavailable. Close search to retry.
          </p>
          <p v-else-if="!results.length" role="status" class="py-6 text-center text-sm">
            No results found.
          </p>
          <ComboboxGroup v-for="group in results" :key="group.label" class="border-b p-1 last:border-0">
            <ComboboxLabel class="px-2 py-1.5 text-xs font-medium text-muted-foreground">
              {{ group.label }}
            </ComboboxLabel>
            <ComboboxItem
              v-for="item in group.items"
              :key="item.id"
              :value="item.id"
              :text-value="item.label"
              class="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground pointer-coarse:min-h-11"
              @select.prevent="select(item)"
            >
              <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
              <span v-if="item.detail" class="shrink-0 text-xs text-muted-foreground">{{ item.detail }}</span>
            </ComboboxItem>
          </ComboboxGroup>
        </ComboboxContent>
      </ComboboxRoot>
    </DialogContent>
  </Dialog>
</template>
