import { randomUUID } from 'node:crypto'
import { expect } from 'vitest'
import { images } from '~~/test/support/images'
import { setupRequestTests } from '~~/test/support/request'

const { test, post } = setupRequestTests()

test('400: a file from a different chat cannot be attached even by the same owner', async ({ api }) => {
  const id = randomUUID()
  const path = `${api.userId}/${randomUUID()}/image.png`
  await api.blob.put(path, new Blob([images[0]], { type: 'image/png' }))
  const message = {
    role: 'user',
    parts: [
      { type: 'text', text: 'Describe this image' },
      { type: 'file', mediaType: 'image/png', url: `/api/upload/${path}` }
    ]
  }

  const response = await post('/api/chats', { id, message })

  expect(response.status).toBe(400)
  expect(await api.chatRepository.findOwner(id)).toBeUndefined()
})
