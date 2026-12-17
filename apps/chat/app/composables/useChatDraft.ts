import { ensureBlob } from '@nuxthub/core/blob'
import { useDropZone, useFileDialog } from '@vueuse/core'
import type { FileUIPart } from 'ai'
import { toast } from 'vue-sonner'

export function useChatDraft(chatId: MaybeRef<string>, sending?: Ref<boolean>) {
  const input = ref('')
  const { model } = useChatStreams()
  const files = ref<FileWithStatus[]>([])
  const { user } = useUserSession()
  const busy = ref(false)
  const features = useChatFeatures()
  const locked = computed(() => features.value.needsGatewayKey || busy.value || !!sending?.value)

  function discardUpload(url: string) {
    void $fetch(url, { method: 'DELETE', retry: 0 }).catch(() => {
      console.warn('Could not remove an unused chat attachment.')
    })
  }

  function addFiles(selection: FileList | File[] | null) {
    if (!selection || !user.value || locked.value) return
    for (const file of Array.from(selection)) {
      const item: FileWithStatus = {
        file,
        id: crypto.randomUUID(),
        previewUrl: URL.createObjectURL(file),
        status: 'idle'
      }
      try {
        ensureBlob(file, { maxSize: FILE_UPLOAD_CONFIG.maxSize, types: [...FILE_UPLOAD_CONFIG.types] })
      } catch {
        item.status = 'invalid'
        item.error = `Choose an image, PDF or CSV up to ${FILE_UPLOAD_CONFIG.maxSize}.`
        toast.error(`Cannot attach ${file.name}`, { description: item.error })
      }
      files.value.push(item)
    }
  }

  const dropzoneRef = ref<HTMLElement>()
  const { isOverDropZone: isDragging } = useDropZone(dropzoneRef, { onDrop: addFiles })
  const { open, onChange, reset } = useFileDialog({
    accept: FILE_UPLOAD_CONFIG.acceptPattern,
    multiple: true,
    reset: true
  })
  onChange(addFiles)

  async function uploadPart(item: FileWithStatus): Promise<FileUIPart | null> {
    const { file, uploadedUrl } = item
    if (uploadedUrl) return { type: 'file', mediaType: file.type, url: uploadedUrl }

    item.status = 'uploading'
    const body = new FormData()
    body.append('files', file)
    try {
      const { url } = await $fetch(`/api/upload/${unref(chatId)}`, { method: 'PUT', body })
      if (!files.value.includes(item)) {
        discardUpload(url)
        return null
      }
      item.uploadedUrl = url
      item.status = 'uploaded'
      return { type: 'file', mediaType: file.type, url }
    } catch {
      item.status = 'error'
      item.error = 'Upload failed. Send again to retry or remove this file.'
      return null
    }
  }

  async function prepare(text = input.value) {
    if (locked.value || !text.trim()) return null
    input.value = text
    const selectedModel = model.value
    const draft = files.value
    if (!draft.length) return { text, files: [], selectedModel }
    if (!user.value) return null
    if (draft.some(item => item.status === 'invalid')) {
      toast.error('Remove unsupported attachments before sending.')
      return null
    }

    busy.value = true
    try {
      const parts = await Promise.all(draft.map(uploadPart))
      // Navigation or logout can discard the draft while a PUT is in flight.
      if (files.value !== draft) return null
      if (parts.every(part => part !== null)) {
        // A POST may succeed even if the client never receives confirmation.
        for (const item of draft) item.status = 'submitted'
        return { text, files: parts, selectedModel }
      }
      toast.error('Upload failed. Send again to retry or remove the failed file.')
      return null
    } finally {
      if (files.value === draft) busy.value = false
    }
  }

  async function removeFile(id: string) {
    const item = files.value.find(file => file.id === id)
    if (!item || locked.value) return
    if (item.uploadedUrl) {
      busy.value = true
      try {
        await $fetch(item.uploadedUrl, { method: 'DELETE', retry: 0 })
      } catch {
        if (files.value.includes(item)) toast.error('Could not remove the attachment. Please try again.')
        return
      } finally {
        if (files.value.includes(item)) busy.value = false
      }
      if (!files.value.includes(item)) return
    }
    URL.revokeObjectURL(item.previewUrl)
    files.value = files.value.filter(file => file.id !== id)
  }

  // Uploaded URLs belong to one chat. Keep the local files when moving a draft to a new ID.
  function resetUploads() {
    for (const item of files.value) {
      if (!item.uploadedUrl) continue
      delete item.uploadedUrl
      item.status = 'idle'
    }
  }

  function clear() {
    input.value = ''
    busy.value = false
    for (const item of files.value) {
      if (item.status === 'uploaded' && item.uploadedUrl) discardUpload(item.uploadedUrl)
      URL.revokeObjectURL(item.previewUrl)
    }
    files.value = []
    reset()
  }

  watch(() => user.value?.id, (_, previous) => {
    if (previous) clear()
  })
  onUnmounted(clear)

  return { dropzoneRef, isDragging, input, model, open, files, locked, prepare, removeFile, resetUploads, clear }
}
