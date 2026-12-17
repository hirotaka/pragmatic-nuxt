<script setup lang="ts">
import type { UIMessage } from 'ai'
import { Copy, CopyCheck, RotateCcw } from 'lucide-vue-next'
import { getTextFromMessage } from '@/utils/ai'

const route = useRoute()
const { copied, copy } = useCopyText()
const streams = useChatStreams()
const id = route.params.id as string
const checking = ref(false)
const draft = useChatDraft(id, checking)
const { dropzoneRef, isDragging, locked } = draft
const { chat, error, status, retryLoad, resumed } = await streams.useConversation(id)
if (import.meta.server && !chat.value) {
  const statusCode = error.value?.statusCode ?? 500
  throw createError({ statusCode, statusMessage: statusCode === 404 ? 'Chat not found' : 'Could not load this chat' })
}

const composer = useTemplateRef('composer')
const announcement = ref('')
const generating = computed(() => chat.value?.status === 'submitted' || chat.value?.status === 'streaming')

function announceReply() {
  const message = chat.value?.lastMessage
  // Errors and unsaved replies already have their own live notifications.
  if (generating.value) announcement.value = 'Generating reply.'
  else if (chat.value?.status === 'ready' && message?.role === 'assistant' && !message.metadata?.unsaved) {
    announcement.value = message.parts.some(part => part.type === 'data-reply-limit')
      ? 'Reply reached the output limit.'
      : 'Reply complete.'
  } else announcement.value = ''
}

onMounted(() => {
  // A first reply can finish before navigation. Don't announce a normal history read.
  if (resumed) announceReply()
})
watch(generating, announceReply)

async function stop() {
  const current = chat.value
  if (!current) return
  await current.stop()
  if (current.lastMessage?.role === 'user') announcement.value = 'Reply stopped. Retry response is available.'
}

async function handleSubmit() {
  if (chat.value?.status !== 'ready' || streams.isActive(id)) return
  const message = await draft.prepare()
  if (!message) return
  const { selectedModel, text, files } = message
  void streams.generate(chat.value, selectedModel, { text, files })
  draft.clear()
}

async function retry() {
  if (!chat.value || locked.value) return
  const trigger = document.activeElement
  checking.value = true
  try {
    await streams.retry(chat.value, streams.model.value)
  } finally {
    checking.value = false
    await nextTick()
    if (document.activeElement === trigger || document.activeElement === document.body) composer.value?.focus()
  }
}

const assistant = computed(() => {
  const copiedId = copied.value
  return {
    actions(message: UIMessage) {
      const done = copiedId === message.id
      return [{
        label: done ? 'Copied' : 'Copy',
        icon: done ? CopyCheck : Copy,
        onClick: () => copy(getTextFromMessage(message), message.id)
      }]
    }
  }
})
</script>

<template>
  <div ref="dropzoneRef" class="relative flex flex-col flex-1 min-h-0">
    <AppDashboardNavbar />
    <p role="status" aria-atomic="true" class="sr-only">
      {{ announcement }}
    </p>
    <DragDropOverlay v-if="chat" :show="isDragging" />

    <div v-if="!chat" class="flex flex-1 flex-col items-center justify-center gap-3 px-4">
      <p role="status">
        {{ error?.statusCode === 404 ? 'Chat not found' : 'Could not load this chat.' }}
      </p>
      <Button v-if="error?.statusCode !== 404" :disabled="status === 'pending'" @click="retryLoad">
        Retry chat
      </Button>
      <NuxtLink to="/" class="text-sm underline underline-offset-4">Go back home</NuxtLink>
    </div>
    <div v-else class="flex flex-1 overflow-y-auto overscroll-none min-h-0">
      <div class="min-w-0 flex-1 flex flex-col gap-4 sm:gap-6 max-w-3xl mx-auto w-full px-4 sm:px-6">
        <ChatMessages
          role="region"
          aria-label="Conversation"
          :aria-busy="generating"
          should-auto-scroll
          :messages="chat.messages"
          :status="chat.status"
          :assistant="chat.status !== 'streaming' ? assistant : undefined"
          class="flex-1 pb-4 sm:pb-6"
        >
          <template #content="{ message }">
            <ChatMessageContent :message="message" />
            <Button
              v-if="message.metadata?.unsaved && chat.lastMessage?.id === message.id && chat.status === 'ready'"
              variant="outline"
              size="sm"
              :disabled="locked"
              @click="retry"
            >
              <RotateCcw />
              Generate a new reply
            </Button>
          </template>
        </ChatMessages>

        <Button
          v-if="chat.status === 'ready' && chat.lastMessage?.role === 'user'"
          variant="outline"
          size="sm"
          class="self-start"
          :disabled="locked"
          @click="retry"
        >
          <RotateCcw />
          Retry response
        </Button>
      </div>
    </div>

    <div v-if="chat" class="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <ChatComposer
        ref="composer"
        :draft="draft"
        :status="chat.status"
        class="rounded-b-none"
        @submit="handleSubmit"
        @stop="stop"
        @retry="retry"
      />
    </div>
  </div>
</template>
