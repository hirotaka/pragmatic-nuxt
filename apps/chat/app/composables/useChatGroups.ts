import { useMounted, useNow } from '@vueuse/core'
import { differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns'

export interface UIChat {
  id: string
  label: string
  createdAt: string
}

export interface ChatGroup {
  label: string
  items: UIChat[]
}

function groupLabel(date: Date, today: number) {
  const days = differenceInCalendarDays(today, date)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days <= 7) return 'Previous 7 days'
  if (days <= 30) return 'Previous 30 days'
  return format(date, 'MMMM yyyy')
}

export function useChatGroups(chats: Ref<UIChat[] | undefined>) {
  // The server doesn't know the browser's time zone. Keep UTC dates through hydration.
  const initialDay = useState('chat-history-day', () => new Date().toISOString().slice(0, 10))
  const mounted = useMounted()
  const now = useNow({ interval: 60_000 })
  const today = computed(() => mounted.value ? startOfDay(now.value).getTime() : parseISO(initialDay.value).getTime())

  const groups = computed(() => {
    // The API returns newest first, including ties within the same second.
    const byLabel = new Map<string, UIChat[]>()
    for (const chat of chats.value ?? []) {
      const date = mounted.value ? new Date(chat.createdAt) : parseISO(chat.createdAt.slice(0, 10))
      const label = groupLabel(date, today.value)
      const items = byLabel.get(label)
      if (items) items.push(chat)
      else byLabel.set(label, [chat])
    }
    return Array.from(byLabel, ([label, items]) => ({ label, items }))
  })

  return { groups }
}
