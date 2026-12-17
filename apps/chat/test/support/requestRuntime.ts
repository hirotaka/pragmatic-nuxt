import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { db, schema } from 'hub:db'

export { blob } from 'hub:blob'
export { chatRepository } from '#server/repository/chatRepository'

export const userId = 'alice'
const app = useNitroApp()

const key = randomUUID()

app.hooks.hook('request', async (event) => {
  if (getHeader(event, 'x-test-key') !== key) throw createError({ statusCode: 403 })
  await setUserSession(event, { user: { id: userId, name: 'Alice', avatar: '' } })
})

// localFetch skips the response close event that releases the chat's generation lock.
const server = createServer(toNodeListener(app.h3App))
let origin: string

export async function listen(database: string) {
  // Never reset tables if another Nuxt process regenerated the client for a different database.
  const { rows } = await db.$client.execute('PRAGMA database_list')
  if (rows.find(row => row.name === 'main')?.file !== database) throw new Error('Expected the disposable test database')

  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing test server port')
  origin = `http://127.0.0.1:${address.port}`
}

export function request(path: string, init?: RequestInit) {
  const headers = new Headers(init?.headers)
  headers.set('x-test-key', key)
  const url = new URL(path, origin)
  if (url.origin !== origin) throw new Error('Expected a local API request')
  return fetch(url, { ...init, headers, redirect: 'manual' })
}

export async function clearDatabase() {
  await db.delete(schema.messages)
  await db.delete(schema.chats)
  await db.delete(schema.users)
}

export async function close() {
  try {
    await server[Symbol.asyncDispose]()
    await app.hooks.callHook('close')
  } finally {
    db.$client.close()
  }
}
