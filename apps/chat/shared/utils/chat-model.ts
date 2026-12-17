export const chatModels = [
  { label: 'GPT-5 Nano', value: 'openai/gpt-5-nano', icon: 'i-simple-icons-openai' },
  { label: 'Claude Haiku 4.5', value: 'anthropic/claude-haiku-4.5', icon: 'i-simple-icons-anthropic' },
  { label: 'Gemini 3 Flash', value: 'google/gemini-3-flash', icon: 'i-simple-icons-google' }
] as const

export type ChatModelId = typeof chatModels[number]['value']

export function needsDevGatewayKey() {
  return import.meta.dev && !globalThis.AI_SDK_DEFAULT_PROVIDER
    && !process.env.AI_GATEWAY_API_KEY?.trim() && !process.env.VERCEL_OIDC_TOKEN
}
