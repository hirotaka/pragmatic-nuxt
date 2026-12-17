<script setup lang="ts">
import { Plus, Search, X } from 'lucide-vue-next'
import type { ChatGroup } from '@/composables/useChatGroups'
import { useSidebar } from '@/components/ui/sidebar/utils'

const props = defineProps<{
  groups: ChatGroup[]
}>()

const emit = defineEmits<{
  deleteChat: [id: string]
  search: []
}>()

const route = useRoute()
const { user, loggedIn, openInPopup } = useUserSession()
const features = useChatFeatures()
const { state, isMobile, setOpenMobile } = useSidebar()
const collapsed = computed(() => !isMobile.value && state.value === 'collapsed')

const pageSize = 50
const limit = ref(pageSize)
const history = computed(() => {
  const groups: ChatGroup[] = []
  let remaining = limit.value
  for (const group of props.groups) {
    if (remaining === 0) return { groups, hasMore: true }
    if (group.items.length > remaining) {
      groups.push({ ...group, items: group.items.slice(0, remaining) })
      return { groups, hasMore: true }
    }
    groups.push(group)
    remaining -= group.items.length
  }
  return { groups, hasMore: false }
})

watch(() => user.value?.id, () => {
  limit.value = pageSize
})

async function showMore(event: MouseEvent) {
  const content = (event.currentTarget as HTMLElement).closest('[data-sidebar="content"]')
  const firstNew = limit.value
  limit.value += pageSize
  await nextTick()
  content?.querySelectorAll('a')[firstNew]?.focus()
}

function closeMobileSidebar() {
  if (isMobile.value) setOpenMobile(false)
}

function deleteChat(id: string) {
  closeMobileSidebar()
  emit('deleteChat', id)
}
</script>

<template>
  <Sidebar variant="inset" collapsible="icon">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton as-child size="lg" tooltip="Chat">
            <NuxtLink to="/" @click="closeMobileSidebar">
              <div class="flex aspect-square size-6 items-center justify-center">
                <Logo class="h-6 w-auto" />
              </div>
              <div class="flex flex-col gap-0.5 leading-none">
                <span class="font-semibold">Chat</span>
              </div>
            </NuxtLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton tooltip="Search" aria-keyshortcuts="Control+K Meta+K" @click="emit('search')">
            <Search class="size-4" />
            <span>Search</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton as-child tooltip="New chat">
            <NuxtLink to="/" @click="closeMobileSidebar">
              <Plus class="size-4" />
              <span>New chat</span>
            </NuxtLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <template v-if="!collapsed">
        <SidebarGroup v-for="group in history.groups" :key="group.label">
          <SidebarGroupLabel>{{ group.label }}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem v-for="chat in group.items" :key="chat.id">
                <SidebarMenuButton as-child :is-active="route.params.id === chat.id">
                  <NuxtLink :to="`/chat/${chat.id}`" @click="closeMobileSidebar">
                    <span class="truncate" :class="chat.label === 'Untitled' ? 'text-muted-foreground' : ''">
                      {{ chat.label }}
                    </span>
                  </NuxtLink>
                </SidebarMenuButton>
                <SidebarMenuAction show-on-hover @click="deleteChat(chat.id)">
                  <X class="size-4" />
                  <span class="sr-only">Delete {{ chat.label }}</span>
                </SidebarMenuAction>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup v-if="history.hasMore">
          <Button variant="outline" class="pointer-coarse:min-h-11" @click="showMore">
            Load more chats
          </Button>
        </SidebarGroup>
      </template>
    </SidebarContent>

    <SidebarFooter v-if="loggedIn || features.githubSignIn">
      <SidebarMenu>
        <SidebarMenuItem>
          <UserMenu v-if="loggedIn" />
          <SidebarMenuButton v-else tooltip="Login with GitHub" @click="openInPopup('/auth/github')">
            <Icon name="i-simple-icons-github" class="size-4 shrink-0" />
            <span>Login with GitHub</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  </Sidebar>
</template>
