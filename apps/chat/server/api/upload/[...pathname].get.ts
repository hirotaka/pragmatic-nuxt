import { blob } from 'hub:blob'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const pathname = getRouterParam(event, 'pathname')
  const owned = session.user && pathname && getOwnedAttachmentPath(pathname, session.user.id)
  if (!owned) throw createError({ statusCode: 404, statusMessage: 'Attachment not found' })

  setResponseHeaders(event, {
    'Content-Security-Policy': 'sandbox; default-src \'none\'',
    'X-Content-Type-Options': 'nosniff'
  })
  return blob.serve(event, owned)
})
