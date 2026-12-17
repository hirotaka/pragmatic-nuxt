import { db } from '@nuxthub/db'
import { chats, messages } from '@nuxthub/db/schema'
import { and, asc, desc, eq, sql } from 'drizzle-orm'

const ownedBy = (id: string, userId: string) => and(eq(chats.id, id), eq(chats.userId, userId))

export const chatRepository = {
  async createWithQuestion(id: string, userId: string, parts: ChatUIMessage['parts']) {
    const [[chat]] = await db.batch([
      db.insert(chats).values({ id, userId, title: '' }).returning({ id: chats.id }),
      db.insert(messages).values({ chatId: id, role: 'user', parts })
    ])
    return chat
  },

  listByOwner(userId: string) {
    return db.query.chats.findMany({
      columns: { id: true, title: true, createdAt: true },
      where: eq(chats.userId, userId),
      // SQLite timestamps here have second precision. Break ties by insertion order.
      orderBy: [desc(chats.createdAt), sql`rowid desc`]
    })
  },

  findWithMessages(id: string, userId: string) {
    return db.query.chats.findFirst({
      where: ownedBy(id, userId),
      columns: { id: true, title: true, userId: true },
      with: {
        messages: {
          columns: { id: true, role: true, parts: true },
          orderBy: fields => [asc(fields.createdAt), sql`rowid`]
        }
      }
    })
  },

  findByOwner(id: string, userId: string) {
    return db.query.chats.findFirst({ where: ownedBy(id, userId), columns: { id: true } })
  },

  findOwner(id: string) {
    return db.query.chats.findFirst({ where: eq(chats.id, id), columns: { userId: true } })
  },

  findAttachmentReferences(id: string, userId: string) {
    return db.query.chats.findFirst({
      where: ownedBy(id, userId),
      columns: { id: true },
      with: { messages: { columns: { parts: true } } }
    })
  },

  updateTitle(id: string, userId: string, title: string) {
    return db.update(chats).set({ title }).where(ownedBy(id, userId))
  },

  async appendMessage(chatId: string, userId: string, message: Pick<ChatUIMessage, 'id' | 'role' | 'parts'>) {
    // Check ownership in the write itself: the chat can be deleted and recreated during generation.
    const [inserted] = await db.insert(messages).select(
      db.select({
        id: sql`${message.id}`.as('id'),
        chatId: chats.id,
        role: sql`${message.role}`.as('role'),
        parts: sql`${JSON.stringify(message.parts)}`.as('parts'),
        createdAt: sql`unixepoch()`.as('created_at')
      }).from(chats).where(ownedBy(chatId, userId))
    ).onConflictDoNothing({ target: messages.id }).returning({ id: messages.id })
    return !!inserted
  },

  transferFromGuest(sessionId: string, userId: string) {
    return db.update(chats).set({ userId }).where(eq(chats.userId, sessionId))
  },

  deleteByOwner(id: string, userId: string) {
    return db.delete(chats).where(ownedBy(id, userId))
  }
}
