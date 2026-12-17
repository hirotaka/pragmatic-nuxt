import { randomUUID } from 'node:crypto'
import { assert, expect } from 'vitest'
import { images } from '~~/test/support/images'
import { setupRequestTests } from '~~/test/support/request'

const { test, post } = setupRequestTests()

test('the first model receives both images and the next model receives the full conversation', async ({ api }) => {
  const { chatRepository, blob, userId, models } = api
  const firstModel = 'openai/gpt-5-nano'
  const nextModel = 'anthropic/claude-haiku-4.5'
  const id = randomUUID()
  const files = await Promise.all(images.map(async (image, index) => {
    const path = `${userId}/${id}/${index}.png`
    await blob.put(path, new Blob([image], { type: 'image/png' }))
    return { type: 'file' as const, mediaType: 'image/png', url: `/api/upload/${path}` }
  }))
  const text = { type: 'text' as const, text: 'Compare' }
  const question = { role: 'user', parts: [text, ...files] }
  const created = await post('/api/chats', { id, message: question })
  expect(created.status).toBe(200)
  const chat = await chatRepository.findWithMessages(id, userId)
  const message = chat?.messages[0]
  assert(message)
  const first = await post(`/api/chats/${id}`, { model: firstModel, message })
  expect(first.status).toBe(200)
  await first.text()

  const expectedQuestion = {
    role: 'user',
    content: [text, ...images.map(image => ({ type: 'file', mediaType: 'image/png', data: image.toString('base64') }))]
  }
  const firstCalls = models[firstModel]?.doStreamCalls
  expect(firstCalls).toHaveLength(1)
  expect(firstCalls?.[0]?.prompt.filter(message => message.role !== 'system')).toMatchObject([expectedQuestion])

  const followUp = { id: randomUUID(), role: 'user', parts: [{ type: 'text', text: 'Continue' }] }
  const response = await post(`/api/chats/${id}`, { model: nextModel, message: followUp })
  expect(response.status).toBe(200)
  await response.text()

  const calls = models[nextModel]?.doStreamCalls
  expect(calls).toHaveLength(1)
  const prompt = calls?.[0]?.prompt.filter(message => message.role !== 'system')
  expect(prompt).toMatchObject([
    expectedQuestion,
    { role: 'assistant', content: [{ type: 'text', text: expect.stringContaining('Compare') }] },
    { role: 'user', content: followUp.parts }
  ])

  const saved = await chatRepository.findWithMessages(id, userId)
  expect(saved?.messages.slice(2)).toMatchObject([followUp, { role: 'assistant' }])
  expect(saved?.messages.at(-1)?.parts).toContainEqual(
    expect.objectContaining({ type: 'text', text: expect.stringContaining('Continue') })
  )
})

test('400: an unsupported model leaves the saved question unanswered', async ({ api }) => {
  const id = randomUUID()
  const parts = [{ type: 'text' as const, text: 'Hello' }]
  await api.chatRepository.createWithQuestion(id, api.userId, parts)
  const before = await api.chatRepository.findWithMessages(id, api.userId)

  const message = before?.messages[0]
  assert(message)
  const response = await post(`/api/chats/${id}`, { model: 'unsupported', message })

  expect(response.status).toBe(400)
  expect(await api.chatRepository.findWithMessages(id, api.userId)).toEqual(before)
})
