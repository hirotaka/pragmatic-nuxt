<script setup lang="ts">
import { Paperclip } from 'lucide-vue-next'

const { loggedIn } = useUserSession()
const features = useChatFeatures()

defineProps<{
  open: () => void
  disabled?: boolean
}>()
</script>

<template>
  <TooltipProvider v-if="loggedIn || features.githubSignIn">
    <Tooltip>
      <TooltipTrigger as-child>
        <span class="inline-flex">
          <Button
            type="button"
            aria-label="Attach file"
            variant="ghost"
            size="sm"
            :disabled="!loggedIn || disabled"
            @click="open()"
          >
            <Paperclip class="size-4" />
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent v-if="!loggedIn" side="top">
        You need to be logged in to upload files
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
