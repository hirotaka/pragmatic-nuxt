<script setup lang="ts">
const props = defineProps<{
  title: string
  description: string
  pending?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{ confirm: [], closeAutoFocus: [] }>()

const cancel = useTemplateRef('cancel')
watch(() => props.pending, (pending) => {
  // Disabling the focused Delete button drops focus during the request.
  if (!pending && open.value && document.activeElement === document.body) cancel.value?.$el.focus()
}, { flush: 'post' })

function escape(event: KeyboardEvent) {
  if (props.pending) event.preventDefault()
}
</script>

<template>
  <Dialog v-model:open="open" :modal="true">
    <DialogContent
      :show-close-button="false"
      @interact-outside.prevent
      @escape-key-down="escape"
      @close-auto-focus="emit('closeAutoFocus')"
    >
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <DialogFooter class="flex-row justify-end">
        <Button
          ref="cancel"
          variant="ghost"
          :disabled="pending"
          @click="open = false"
        >
          Cancel
        </Button>
        <Button :disabled="pending" @click="emit('confirm')">
          Delete
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
