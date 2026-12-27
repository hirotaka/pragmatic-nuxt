import { afterEach, beforeEach, expect, test, vi } from 'vitest'

interface ScheduledEvent {
  controller: { cron: string, noRetry: () => void }
  env: unknown
}

const hook = vi.fn<(name: string, handler: (event: ScheduledEvent) => Promise<void>) => void>()

beforeEach(() => {
  hook.mockClear()
  vi.stubGlobal('defineNitroPlugin', <T>(plugin: T) => plugin)
})

afterEach(() => vi.unstubAllGlobals())

async function setup() {
  const { default: registerPlugin } = await import('~~/server/plugins/demoReset')
  registerPlugin({ hooks: { hook } } as unknown as Parameters<typeof registerPlugin>[0])
  const scheduled = hook.mock.calls.find(([name]) => name === 'cloudflare:scheduled')?.[1]
  if (!scheduled) throw new Error('Cloudflare scheduled hook was not registered')

  const run = vi.fn<() => Promise<unknown>>().mockResolvedValue(undefined)
  const prepare = vi.fn(() => ({ run }))
  const list = vi.fn()
  const remove = vi.fn().mockResolvedValue(undefined)
  const noRetry = vi.fn()
  const env = { DB: { prepare }, BLOB: { list, delete: remove } }
  const controller = { cron: '17 20 * * *', noRetry }
  return { scheduled, env, controller, run, prepare, list, remove, noRetry }
}

function object(key: string, uploaded: Date) {
  return { key, uploaded }
}

test('deletes chats and pages of existing attachments, including drafts', async () => {
  const { scheduled, env, controller, run, prepare, list, remove, noRetry } = await setup()
  const earlier = new Date(0)
  const later = new Date('9999-01-01')
  list.mockResolvedValueOnce({
    objects: [object('owner/chat/file.png', earlier), object('owner/new/file.png', later)],
    truncated: true,
    cursor: 'next-page'
  }).mockResolvedValueOnce({
    objects: [object('owner/draft/file.png', earlier)],
    truncated: false
  })
  run.mockImplementation(async () => {
    expect(noRetry).toHaveBeenCalledOnce()
  })

  await scheduled({ controller, env })

  expect(prepare).toHaveBeenCalledExactlyOnceWith('DELETE FROM main."chats"')
  expect(list).toHaveBeenCalledTimes(2)
  expect(list).toHaveBeenNthCalledWith(2, { cursor: 'next-page' })
  expect(remove.mock.calls).toEqual([[['owner/chat/file.png']], [['owner/draft/file.png']]])
})

test('ignores a different Cron expression without accessing storage', async () => {
  const { scheduled, env, controller, prepare, list, noRetry } = await setup()

  await scheduled({ controller: { ...controller, cron: '* * * * *' }, env })

  expect(noRetry).not.toHaveBeenCalled()
  expect(prepare).not.toHaveBeenCalled()
  expect(list).not.toHaveBeenCalled()
})

test('fails before deleting chats when the R2 binding is missing', async () => {
  const { scheduled, env, controller, prepare } = await setup()

  await expect(scheduled({ controller, env: { DB: env.DB } })).rejects.toThrow('BLOB binding is missing')
  expect(prepare).not.toHaveBeenCalled()
})

test('does not delete attachments when D1 fails', async () => {
  const { scheduled, env, controller, run, list } = await setup()
  const error = new Error('D1 unavailable')
  run.mockRejectedValue(error)

  await expect(scheduled({ controller, env })).rejects.toBe(error)
  expect(list).not.toHaveBeenCalled()
})

test('reports a failed R2 deletion without retrying it', async () => {
  const { scheduled, env, controller, list, remove, noRetry } = await setup()
  const error = new Error('R2 unavailable')
  list.mockResolvedValue({ objects: [object('owner/chat/file.png', new Date(0))], truncated: false })
  remove.mockRejectedValue(error)

  await expect(scheduled({ controller, env })).rejects.toBe(error)
  expect(noRetry).toHaveBeenCalledOnce()
  expect(remove).toHaveBeenCalledOnce()
})
