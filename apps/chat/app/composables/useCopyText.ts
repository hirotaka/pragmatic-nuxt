import { useTimeoutFn } from '@vueuse/core'
import { toast } from 'vue-sonner'

export function useCopyText() {
  const copied = ref<string | null>(null)
  const { start } = useTimeoutFn(() => {
    copied.value = null
  }, 2000, { immediate: false })

  async function copy(text: string, id: string) {
    copied.value = null
    try {
      await navigator.clipboard.writeText(text)
      copied.value = id
      start()
    } catch {
      toast.error('Could not copy. Select the text and copy it manually.')
    }
  }

  return { copied, copy }
}
