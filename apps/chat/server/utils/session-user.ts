import type { User } from '#auth-utils'

export function sessionUser({ id, name, username, avatar }: User & { username?: string }): User {
  return { id, name: name || username || '', avatar }
}
