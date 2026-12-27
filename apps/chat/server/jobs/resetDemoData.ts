interface AttachmentObject {
  key: string
  uploaded: Date
}

type AttachmentPage = { objects: AttachmentObject[] } & (
  { truncated: false } | { truncated: true, cursor: string }
)

export interface ChatResetBindings {
  DB?: {
    prepare(sql: string): { run(): Promise<unknown> }
  }
  BLOB?: {
    list(options: { cursor?: string }): Promise<AttachmentPage>
    delete(keys: string[]): Promise<void>
  }
}

export async function resetDemoData({ DB, BLOB }: ChatResetBindings) {
  if (!DB) throw new Error('Chat demo reset failed: DB binding is missing')
  if (!BLOB) throw new Error('Chat demo reset failed: BLOB binding is missing')

  const startedAt = Date.now()

  // The messages foreign key cascades on chat deletion. Users are not reset.
  await DB.prepare('DELETE FROM main."chats"').run()

  let cursor: string | undefined
  do {
    const page = await BLOB.list({ cursor })
    // Scan the dedicated bucket to include abandoned drafts, but leave new uploads alone.
    const keys = page.objects.filter(object => object.uploaded.getTime() <= startedAt).map(object => object.key)
    if (keys.length) await BLOB.delete(keys)
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
}
