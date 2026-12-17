import { createMockProvider } from '../../../model'

export default defineNitroPlugin(() => {
  if (import.meta.dev) globalThis.AI_SDK_DEFAULT_PROVIDER = createMockProvider().provider
})
