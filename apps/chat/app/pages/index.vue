<script setup lang="ts">
import { toast } from 'vue-sonner'

const router = useRouter()
const streams = useChatStreams()
const chatId = ref(crypto.randomUUID())
const creating = ref(false)
const draft = useChatDraft(chatId, creating)
const { dropzoneRef, isDragging, locked } = draft
const { user } = useUserSession()
const { saveQuestion, isUnconfirmed } = useChatCreate()
let current = true
onScopeDispose(() => {
  current = false
})

watch(() => user.value?.id, (_, previous) => {
  if (!previous) return
  chatId.value = crypto.randomUUID()
  creating.value = false
})

async function createChat(prompt?: string) {
  const { signal } = streams
  const message = await draft.prepare(prompt)
  if (!message || signal.aborted || creating.value) return
  creating.value = true
  const id = chatId.value
  if (isUnconfirmed(id)) toast.dismiss(`create-${id}`)
  const parts: ChatUIMessage['parts'] = [{ type: 'text', text: message.text }, ...message.files]
  try {
    const { saved, matches } = await saveQuestion(id, parts, signal)
    if (signal.aborted) return
    refreshChatList()
    if (!matches) {
      chatId.value = crypto.randomUUID()
      draft.resetUploads()
      toast.error('A different question was saved. Check your chat history before sending again.')
      return
    }

    // A user who has navigated away still gets the reply, not a forced redirect.
    const open = current && router.currentRoute.value.path === '/'
    if (open) {
      draft.clear()
      chatId.value = crypto.randomUUID()
    }
    await streams.startFirstReply(id, message.selectedModel, open ? () => router.push(`/chat/${id}`) : undefined, saved)
  } catch {
    if (signal.aborted) return
    if (isUnconfirmed(id)) {
      toast.error('Could not confirm the chat was saved. Please try again.', { id: `create-${id}` })
    } else {
      toast.error('The chat was saved. Open it from your history.')
    }
  } finally {
    if (!signal.aborted) creating.value = false
  }
}

const quickChats = [
  {
    label: 'Why use shadcn-vue?',
    icon: 'i-lucide-blocks'
  },
  {
    label: 'Help me create a Vue composable',
    icon: 'i-logos-vue'
  },
  {
    label: 'Tell me more about UnJS',
    icon: 'i-logos-unjs'
  },
  {
    label: 'Why should I consider VueUse?',
    icon: 'i-logos-vueuse'
  },
  {
    label: 'Tailwind CSS best practices',
    icon: 'i-logos-tailwindcss-icon'
  },
  {
    label: 'Show a sample forecast for Bordeaux',
    icon: 'i-lucide-sun'
  },
  {
    label: 'Show me a chart of sales data',
    icon: 'i-lucide-chart-line'
  }
]
</script>

<template>
  <div class="flex flex-col flex-1 min-h-0">
    <AppDashboardNavbar />

    <div ref="dropzoneRef" class="flex min-h-0 flex-1 overflow-y-auto">
      <DragDropOverlay :show="isDragging" />

      <div class="flex-1 flex flex-col justify-center gap-4 sm:gap-6 py-8 max-w-3xl mx-auto w-full px-4 sm:px-6">
        <h1 class="text-3xl sm:text-4xl text-foreground font-bold">
          How can I help you today?
        </h1>

        <ChatComposer :draft="draft" @submit="createChat()" />

        <div class="flex flex-wrap gap-2">
          <Button
            v-for="quickChat in quickChats"
            :key="quickChat.label"
            variant="outline"
            size="sm"
            class="rounded-full"
            :disabled="locked"
            @click="createChat(quickChat.label)"
          >
            <LucideIcon v-if="quickChat.icon.startsWith('i-lucide-')" :name="quickChat.icon" class="size-4" />
            <Icon v-else :name="quickChat.icon" class="size-4" />
            {{ quickChat.label }}
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
