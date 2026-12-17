import { callback, clientId, clientSecret, origin } from '../../../../oauth'

const accessToken = 'fixture-token'
const codes = new Set<string>()

export default defineEventHandler(async (event) => {
  if (!import.meta.dev || getRequestURL(event).origin !== origin) throw createError({ statusCode: 404 })

  const operation = getRouterParam(event, 'operation')
  if (operation === 'authorize' && event.method === 'GET') {
    const query = getQuery(event)
    if (query.client_id !== clientId || query.redirect_uri !== callback || typeof query.state !== 'string' || !query.state) {
      throw createError({ statusCode: 400, statusMessage: 'Unexpected authorization request' })
    }
    const code = crypto.randomUUID()
    codes.add(code)
    const redirect = new URL(callback)
    redirect.searchParams.set('code', code)
    redirect.searchParams.set('state', query.state)
    return sendRedirect(event, redirect.href)
  }

  if (operation === 'token' && event.method === 'POST') {
    const body = await readBody<Record<string, unknown>>(event)
    if (body?.grant_type !== 'authorization_code' || body.client_id !== clientId || body.client_secret !== clientSecret || body.redirect_uri !== callback || typeof body.code !== 'string' || !codes.delete(body.code)) {
      throw createError({ statusCode: 400, statusMessage: 'Unexpected token request' })
    }
    return { access_token: accessToken }
  }

  if (operation === 'user' && event.method === 'GET' && getHeader(event, 'authorization') === `token ${accessToken}`) {
    return { id: 12012, login: 'fixture-oauth-user', name: 'Fixture OAuth User', email: 'oauth@example.invalid', avatar_url: '/favicon.ico' }
  }

  throw createError({ statusCode: 404 })
})
