import { simulateReadableStream } from 'ai'
import { MockLanguageModelV3, MockProviderV3 } from 'ai/test'
import { chatModels } from '../../shared/utils/chat-model'

type StreamPart = Awaited<ReturnType<MockLanguageModelV3['doStream']>>['stream'] extends ReadableStream<infer T> ? T : never

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 }
}
const finishReason = { unified: 'stop' as const, raw: undefined }

export function createMockProvider() {
  const models = Object.fromEntries(chatModels.map(({ value }) => [value, model(value)]))
  return { provider: new MockProviderV3({ languageModels: models }), models }
}

function model(modelId: string) {
  return new MockLanguageModelV3({
    provider: 'local-fixture',
    modelId,
    doGenerate: async () => ({
      content: [{ type: 'text', text: 'Fixture conversation' }], finishReason, usage, warnings: []
    }),
    doStream: async ({ prompt }) => {
      const user = prompt.findLast(message => message.role === 'user')
      const text = user?.content.find(part => part.type === 'text')?.text ?? ''
      const chunks: StreamPart[] = [{ type: 'stream-start', warnings: [] }]
      if (text.startsWith('Show tools') && prompt.at(-1)?.role !== 'tool') {
        const chart = {
          title: 'Fixture sales', xKey: 'month',
          data: [{ month: 'Jan', sales: 10 }, { month: 'Feb', sales: 15 }],
          series: [{ key: 'sales', name: 'Sales', color: '#3366ff' }]
        }
        chunks.push({ type: 'tool-call', toolCallId: crypto.randomUUID(), toolName: 'weather', input: JSON.stringify({ location: 'Bordeaux' }) })
        chunks.push({ type: 'tool-call', toolCallId: crypto.randomUUID(), toolName: 'chart', input: JSON.stringify(chart) })
        chunks.push({ type: 'finish', finishReason: { unified: 'tool-calls', raw: undefined }, usage })
      } else {
        chunks.push({ type: 'text-start', id: 'text' })
        chunks.push({ type: 'text-delta', id: 'text', delta: `**Fixture reply** (${modelId}): ${text}` })
        chunks.push({ type: 'text-end', id: 'text' })
        if (text === 'Output limit') {
          chunks.push({ type: 'tool-input-start', id: 'partial', toolName: 'chart' })
          chunks.push({ type: 'tool-input-delta', id: 'partial', delta: '{"data":[' })
          chunks.push({ type: 'finish', finishReason: { unified: 'length', raw: undefined }, usage })
        } else {
          chunks.push({ type: 'finish', finishReason, usage })
        }
      }
      return { stream: simulateReadableStream({ chunks, chunkDelayInMs: 10 }) }
    }
  })
}
