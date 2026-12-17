<script setup lang="ts">
import type { ChatStatus } from 'ai'

const props = defineProps<{
  draft: ReturnType<typeof useChatDraft>
  status?: ChatStatus
}>()
const emit = defineEmits<{
  submit: []
  stop: []
  retry: []
}>()
const { input, files, locked, open, removeFile, model } = props.draft
const features = useChatFeatures()
const prompt = useTemplateRef('prompt')
defineExpose({ focus: () => prompt.value?.textareaRef?.focus() })
</script>

<template>
  <ChatPrompt
    ref="prompt"
    v-model="input"
    :disabled="locked"
    autofocus
    class="[view-transition-name:chat-prompt]"
    @submit="emit('submit')"
  >
    <template v-if="features.needsGatewayKey || files.length" #header>
      <p v-if="features.needsGatewayKey" class="text-sm text-muted-foreground">
        Set <code>AI_GATEWAY_API_KEY</code> in <code>.env</code> and restart the dev server to send messages.
      </p>
      <div v-if="files.length" class="flex flex-wrap gap-2">
        <FileAvatar
          v-for="item in files"
          :key="item.id"
          :name="item.file.name"
          :type="item.file.type"
          :preview-url="item.previewUrl"
          :status="item.status"
          :error="item.error"
          :removable="!locked"
          @remove="removeFile(item.id)"
        />
      </div>
    </template>

    <template #footer>
      <div class="flex items-center gap-1">
        <FileUploadButton :open="open" :disabled="locked" />
        <ModelSelect v-model="model" />
      </div>
      <ChatPromptSubmit
        :status="status"
        :disabled="locked"
        @stop="emit('stop')"
        @reload="emit('retry')"
      />
    </template>
  </ChatPrompt>
</template>
