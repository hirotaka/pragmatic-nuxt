import { expect, test } from '@nuxt/test-utils/playwright'
import type { Page } from '@playwright/test'
import { origin } from '../support/chat-fixtures/oauth'
import { images } from '../support/images'

const longQuestion = `Explain ${'streaming '.repeat(300)}in detail`

test.beforeEach(async ({ context, goto }) => {
  await context.route(url => url.origin !== origin, route => route.abort())
  await goto('/', { waitUntil: 'hydration' })
})

async function send(page: Page, text: string) {
  const prompt = page.getByRole('textbox', { name: 'Message' })
  await prompt.fill(text)
  await prompt.press('Enter')
}

async function signIn(page: Page) {
  const popup = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Login with GitHub' }).click()
  const login = await popup
  await expect(page.getByRole('button', { name: /Fixture OAuth User/ })).toBeVisible()
  await expect.poll(() => login.isClosed()).toBe(true)
}

test('a conversation keeps its replies and chart after reload and disappears after deletion', async ({ page, goto }) => {
  await send(page, 'Show tools')
  await page.getByText('View chart data', { exact: true }).click()
  await expect(page.getByRole('table', { name: 'Fixture sales' })).toContainText('Jan')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Assistant response' })).toContainText('(openai/gpt-5-nano): Show tools')
  await page.getByRole('combobox', { name: 'Model: GPT-5 Nano' }).click()
  await page.getByRole('option', { name: 'Claude Haiku 4.5' }).click()
  await send(page, 'Tell me more')
  await expect(page.getByRole('group', { name: 'Assistant response' }).last()).toContainText('(anthropic/claude-haiku-4.5): Tell me more')
  await expect(page.getByRole('status').filter({ hasText: 'Reply complete.' })).toBeVisible()

  await goto(page.url(), { waitUntil: 'hydration' })
  await expect(page.getByRole('group', { name: 'Assistant response' })).toHaveCount(2)
  await expect(page.getByText('View chart data', { exact: true })).toBeVisible()
  const path = new URL(page.url()).pathname
  await page.getByRole('button', { name: 'Delete Fixture conversation' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page).toHaveURL('/')
  await page.reload()
  await expect(page.locator(`a[href="${path}"]`)).toHaveCount(0)
  expect((await page.request.get(path)).status()).toBe(404)
})

test('returning from the sidebar resumes the same reply without generating another', async ({ page }) => {
  await send(page, longQuestion)
  await expect(page.getByText('Fixture reply', { exact: true })).toBeVisible()
  const path = new URL(page.url()).pathname
  await page.getByRole('link', { name: 'New chat' }).click()
  await expect(page).toHaveURL('/')
  await page.locator(`a[href="${path}"]`).click()
  await expect(page.getByRole('button', { name: 'Stop generating' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible({ timeout: 10000 })
  await page.reload()
  await expect(page.getByRole('group', { name: 'Assistant response' })).toHaveCount(1)
})

test('stopping discards the partial answer until the user retries', async ({ page, goto }) => {
  await send(page, longQuestion)
  const reply = page.getByText('Fixture reply', { exact: true })
  await expect(reply).toBeVisible()
  await page.getByRole('button', { name: 'Stop generating' }).press('Enter')
  await expect(reply).toHaveCount(0)
  await goto(page.url(), { waitUntil: 'hydration' })
  await page.getByRole('button', { name: 'Retry response' }).press('Enter')
  await expect(reply).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible({ timeout: 10000 })
  await page.reload()
  await expect(page.getByText(longQuestion, { exact: true })).toHaveCount(1)
  await expect(reply).toHaveCount(1)
})

test('retry restores a saved reply without another generation request after a lost response', async ({ page }) => {
  let generationRequests = 0
  await page.route('**/api/chats/*', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    generationRequests++
    if (generationRequests > 1) return route.continue()
    // Let the server finish saving, then drop the response before it reaches the browser.
    await expect(await route.fetch()).toBeOK()
    await route.abort('connectionfailed')
  })
  await send(page, 'Recover this reply')
  await page.getByRole('button', { name: 'Retry response' }).click()
  await expect(page.getByRole('group', { name: 'Assistant response' })).toContainText('Recover this reply')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  expect(generationRequests).toBe(1)
})

test('a reply cut off during a tool call remains readable and allows follow-up', async ({ page, goto }) => {
  await send(page, 'Output limit')
  const limit = page.getByText(/This reply reached the output limit/)
  await expect(limit).toBeVisible()
  await goto(page.url(), { waitUntil: 'hydration' })
  await expect(limit).toBeVisible()
  await send(page, 'Continue')
  await expect(page.getByRole('group', { name: 'Assistant response' }).last()).toContainText('Continue')
})

test('sign-in transfers guest history to the account and logout removes access', async ({ page, request }) => {
  await send(page, 'Guest conversation')
  await expect(page.getByText('Fixture reply', { exact: true })).toBeVisible()
  const path = new URL(page.url()).pathname
  const cookies = await page.context().cookies()
  expect(cookies.map(cookie => cookie.name)).toContain('chat-fixture-session')
  const guest = await (await page.request.get('/api/_auth/session')).json()
  await signIn(page)
  const account = await (await page.request.get('/api/_auth/session')).json()
  expect(account.user.id).not.toBe(guest.id)
  await expect(page).toHaveURL(path)
  await expect(page.getByText('Guest conversation', { exact: true })).toBeVisible()
  expect((await request.get(path)).status()).toBe(404)

  await page.getByRole('button', { name: /Fixture OAuth User/ }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  await expect(page).toHaveURL('/')
  expect((await page.request.get(path)).status()).toBe(404)
  await signIn(page)
  await page.locator(`a[href="${path}"]`).click()
  await expect(page.getByText('Guest conversation', { exact: true })).toBeVisible()
})

test('a pending answer cannot be saved into a replacement chat owned by another guest', async ({ page, request }) => {
  await send(page, longQuestion)
  await expect(page.getByText('Fixture reply', { exact: true })).toBeVisible()
  const id = new URL(page.url()).pathname.split('/').pop()
  await expect(await page.request.delete(`/api/chats/${id}`)).toBeOK()
  const message = { role: 'user', parts: [{ type: 'text', text: 'Separate conversation' }] }
  await expect(await request.post('/api/chats', { data: { id, message } })).toBeOK()
  await expect(page.getByText(/This reply wasn’t saved/)).toBeVisible({ timeout: 10000 })
  const replacement = await request.get(`/api/chats/${id}`)
  expect((await replacement.json()).messages).toEqual([expect.objectContaining(message)])
})

test('a failed upload keeps the draft and retry sends both images once', async ({ page }) => {
  await signIn(page)
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Attach file' }).click()
  await (await chooser).setFiles(images.map((buffer, i) => ({ name: `${i}.png`, mimeType: 'image/png', buffer })))
  let uploads = 0
  await page.route('**/api/upload/*', (route) => {
    if (route.request().method() === 'PUT' && ++uploads === 2) return route.fulfill({ status: 503 })
    return route.continue()
  })
  await send(page, 'Compare these images')
  await expect(page.getByText('Upload failed. Send again to retry or remove the failed file.')).toBeVisible()
  const prompt = page.getByRole('textbox', { name: 'Message' })
  await expect(prompt).toHaveValue('Compare these images')
  await prompt.press('Enter')
  await expect(page.getByText('Fixture reply', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Compare these images', { exact: true })).toHaveCount(1)
  const attachments = page.locator('img[src^="/api/upload/"]')
  await expect(attachments).toHaveCount(2)
  for (const [index, image] of images.entries()) {
    const url = await attachments.nth(index).evaluate((img: HTMLImageElement) => img.src)
    const response = await page.request.get(url, { maxRedirects: 0 })
    expect(await response.body()).toEqual(image)
  }
  expect(uploads).toBe(3)
})
