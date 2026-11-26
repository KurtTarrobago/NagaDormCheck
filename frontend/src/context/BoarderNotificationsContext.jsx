import { createContext, useContext, useEffect, useState } from 'react'
import { useBoarder } from './BoarderContext'
import { useBoarderMessages } from './BoarderMessagesContext'
import { ACCOMMODATIONS } from '../data/accommodations'

const BoarderNotificationsContext = createContext(null)
const KEY = 'ndc_boarder_notifications'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// Notifications are built from your own activity.
// TODO: replace with notifications from the Laravel API once the backend is ready
function build(bookings, reports, payments, conversations) {
  const items = [
    {
      id: 'welcome',
      type: 'document',
      title: 'Welcome to NagaDormCheck',
      text: 'Browse verified boarding houses and save your favorites.',
      at: '2026-11-01T09:00:00',
      link: '/boarder',
    },
  ]

  bookings.forEach((b) => {
    const room = ACCOMMODATIONS.find((a) => a.id === b.roomId)
    if (!room) return
    items.push({
      id: `booking-${b.id}`,
      type: 'document',
      title: `Request sent: ${room.name}`,
      text: `Request #${b.requestNo} is awaiting the owner’s confirmation.`,
      at: new Date(b.id).toISOString(),
      link: '/boarder/bookings',
    })
    const payment = payments[b.id]
    if (payment) {
      items.push({
        id: `payment-${b.id}`,
        type: 'approved',
        title: `Payment reported: ${room.name}`,
        text: `Paid via ${payment.method}. Waiting for the owner to confirm.`,
        at: payment.at,
        link: '/boarder/payments',
      })
    }
  })

  reports.forEach((r) => {
    items.push({
      id: `report-${r.id}`,
      type: 'violation',
      title: `Report submitted: ${r.category}`,
      text: `${r.propertyName} · Reference ${r.reference}`,
      at: r.at,
      link: '/boarder/report',
    })
  })

  conversations
    .filter((c) => c.unread > 0)
    .forEach((c) => {
      const last = c.messages[c.messages.length - 1]
      items.push({
        id: `msg-${c.id}-${last.id}`,
        type: 'message',
        title: `New message from ${c.name}`,
        text: last.text,
        at: last.at,
        link: '/boarder/messages',
      })
    })

  return items.sort((x, y) => new Date(y.at) - new Date(x.at))
}

export function BoarderNotificationsProvider({ children }) {
  const { bookings, reports, payments } = useBoarder()
  const { conversations } = useBoarderMessages()
  const [readIds, setReadIds] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(readIds))
    } catch {
      // storage unavailable, keep working in memory
    }
  }, [readIds])

  const notifications = build(bookings, reports, payments, conversations).map((n) => ({
    ...n,
    read: readIds.includes(n.id),
  }))
  const unreadCount = notifications.filter((n) => !n.read).length

  function markRead(id) {
    setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
  }

  function markAllRead() {
    setReadIds((ids) => [...new Set([...ids, ...notifications.map((n) => n.id)])])
  }

  return (
    <BoarderNotificationsContext.Provider
      value={{ notifications, unreadCount, markRead, markAllRead }}
    >
      {children}
    </BoarderNotificationsContext.Provider>
  )
}

export function useBoarderNotifications() {
  return useContext(BoarderNotificationsContext)
}