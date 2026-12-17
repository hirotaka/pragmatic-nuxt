<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'

import { toast } from 'vue-sonner'

const route = useRoute()
const { user } = useUserSession()
const stopChat = provideChatStreams()
const removeChat = useChatDelete()

const sidebarOpen = useCookie<boolean>('sidebar_state', { default: () => true })
const open = ref(false)
const deleteModalOpen = ref(false)
const deleting = ref(false)
let pendingDeleteId: string | null = null

const { data: chats, refresh: refreshChats, clear: clearChats, error: historyError, status: historyStatus } = await useChatList()

watch(() => user.value?.id, () => {
  clearChats()
  open.value = false
  deleteModalOpen.value = false
  pendingDeleteId = null
  refreshChats()
})

const { groups } = useChatGroups(chats)

function deleteChat(id: string) {
  pendingDeleteId = id
  deleteModalOpen.value = true
}

async function restoreSidebarFocus() {
  // Let Reka restore the original button first. It may have left with the mobile sheet.
  await nextTick()
  if (document.activeElement === document.body) {
    document.querySelector<HTMLElement>('[data-sidebar="trigger"]')?.focus()
  }
}

async function onDeleteConfirm() {
  if (!pendingDeleteId || deleting.value) return

  const id = pendingDeleteId
  deleting.value = true
  try {
    await stopChat(id)
    await removeChat(id)
  } catch {
    if (pendingDeleteId === id) toast.error('Could not delete the chat. Please try again.')
    return
  } finally {
    deleting.value = false
  }
  if (pendingDeleteId !== id) return
  pendingDeleteId = null
  deleteModalOpen.value = false

  toast.success('Chat deleted', {
    description: 'Your chat has been deleted'
  })

  refreshChats()

  if (route.params.id === id) {
    await nextTick()
    navigateTo('/')
  }
}

onKeyStroke('c', (e) => {
  if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
  if (open.value || deleteModalOpen.value) return
  if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.matches('input, textarea, select'))) return
  navigateTo('/')
})

onKeyStroke('k', (e) => {
  if (e.isComposing || e.altKey || e.shiftKey || !(e.metaKey || e.ctrlKey)) return
  e.preventDefault()
  if (!e.repeat && !deleteModalOpen.value) open.value = !open.value
})
</script>

<template>
  <SidebarProvider
    :default-open="sidebarOpen"
    :style="{
      '--header-height': 'calc(var(--spacing) * 12)'
    }"
  >
    <AppSidebar :groups="groups" @delete-chat="deleteChat" @search="open = true" />

    <AppDashboardSearch
      v-model:open="open"
      :groups="groups"
      :history-unavailable="!!historyError"
      @close-auto-focus="restoreSidebarFocus"
    />

    <SidebarInset class="min-w-0 max-h-svh md:max-h-[calc(100svh-1rem)]">
      <div v-if="historyError" class="flex items-center justify-center gap-3 border-b px-4 py-2 text-sm">
        <span role="status">Could not load chat history.</span>
        <Button
          variant="outline"
          size="sm"
          :disabled="historyStatus === 'pending'"
          @click="refreshChats()"
        >
          Retry history
        </Button>
      </div>
      <slot />
    </SidebarInset>

    <ModalConfirm
      v-model:open="deleteModalOpen"
      title="Delete chat"
      :pending="deleting"
      description="Are you sure you want to delete this chat? This cannot be undone."
      @confirm="onDeleteConfirm"
      @close-auto-focus="restoreSidebarFocus"
    />
  </SidebarProvider>
</template>
