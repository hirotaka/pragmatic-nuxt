import type { InferUITools, UIMessage } from 'ai'
import { chartTool } from './tools/chart'
import { weatherTool } from './tools/weather'

export const chatTools = { weather: weatherTool, chart: chartTool }

export type ChatUIMessage = UIMessage<
  { unsaved?: boolean },
  { 'chat-title': { message: string }, 'reply-limit': 'length' },
  InferUITools<typeof chatTools>
>

type Part = ChatUIMessage['parts'][number]

export function isSavedPart(part: Part): part is Exclude<Part, { state: 'input-streaming' }> {
  // Partial tool input can contain undefined array entries that JSON turns into null.
  return !('state' in part) || part.state !== 'input-streaming'
}
