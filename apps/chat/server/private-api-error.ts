export default defineNitroErrorHandler(async (error, event, { defaultHandler }) => {
  if (!event.path.startsWith('/api/') || getRouteRules(event).headers?.['cache-control'] !== privateHeaders['cache-control']) return

  // Nitro replaces route-level cache directives with no-cache on errors, including 404s.
  const response = await defaultHandler(error, event, { json: true })
  setResponseStatus(event, response.status, response.statusText)
  setResponseHeaders(event, { ...response.headers, ...privateHeaders })
  return send(event, JSON.stringify(response.body))
})
