<script setup lang="ts">
defineProps<{ message: ChatUIMessage }>()

function getFileName(url: string): string {
  try {
    const urlObj = new URL(url, 'http://localhost')
    const pathname = urlObj.pathname
    const filename = pathname.split('/').pop() || 'file'
    return decodeURIComponent(filename)
  } catch {
    return 'file'
  }
}
</script>

<template>
  <p v-if="message.metadata?.unsaved" role="status" class="text-sm font-medium">
    This reply wasn’t saved. Copy it before leaving this chat. Future replies won’t use it.
  </p>
  <template v-for="(part, index) in message.parts" :key="`${message.id}-${part.type}-${index}${'state' in part ? `-${part.state}` : ''}`">
    <Reasoning
      v-if="part.type === 'reasoning'"
      :text="part.text"
      :is-streaming="part.state !== 'done'"
    />
    <ChatMarkdown
      v-else-if="part.type === 'text' && message.role === 'assistant'"
      :value="part.text"
      :cache-key="`${message.id}-${index}`"
      :streaming="part.state === 'streaming'"
    />
    <p v-else-if="part.type === 'text' && message.role === 'user'" class="whitespace-pre-wrap">
      {{ part.text }}
    </p>
    <ToolWeather
      v-else-if="part.type === 'tool-weather'"
      :invocation="part"
    />
    <ToolChart
      v-else-if="part.type === 'tool-chart'"
      :invocation="part"
    />
    <p v-else-if="part.type === 'data-reply-limit'" class="text-sm font-medium">
      This reply reached the output limit.
      <span v-if="!message.metadata?.unsaved">You can ask the model to continue.</span>
    </p>
    <FileAvatar
      v-else-if="part.type === 'file'"
      :name="getFileName(part.url)"
      :type="part.mediaType"
      :preview-url="part.url"
      class="inline-flex"
    />
  </template>
</template>
