export function useChatModel() {
  const defaultModel = chatModels[0].value
  const model = useCookie<ChatModelId>('model', { default: () => defaultModel })
  // A saved choice can outlive the model, including in another open tab.
  watch(model, (id) => {
    if (!chatModels.some(option => option.value === id)) model.value = defaultModel
  }, { immediate: true, flush: 'sync' })
  return model
}
