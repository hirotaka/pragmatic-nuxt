import { db } from '@nuxthub/db'
import { users } from '@nuxthub/db/schema'
import { and, eq } from 'drizzle-orm'

type NewUser = Omit<typeof users.$inferInsert, 'id' | 'createdAt'>

export const userRepository = {
  async exists(id: string) {
    const user = await db.query.users.findFirst({ where: eq(users.id, id), columns: { id: true } })
    return !!user
  },

  async findOrCreate(profile: NewUser) {
    const user = await db.query.users.findFirst({
      where: and(eq(users.provider, profile.provider), eq(users.providerId, profile.providerId))
    })
    if (user) return user

    const [created] = await db.insert(users).values(profile).returning()
    if (!created) throw new Error('Could not create user')
    return created
  }
}
