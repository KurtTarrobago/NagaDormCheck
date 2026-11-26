import { createContext, useContext, useEffect, useState } from 'react'

const NotificationsContext = createContext(null)
const KEY = 'ndc_notifications'

const minutesAgo = (m) => new Date(Date.now() - m * 60000).toISOString()

// Sample data. TODO: replace with notifications from the Laravel API
const SAMPLE = [
  {
    id: 1,
    type: 'approved',
    title: 'Casa Verde Residences is now listed',
    text: 'The Naga City LGU approved your property. Boarders can now find it.',
    at: minutesAgo(25),
    read: false,
    link: '/landlord/properties/1',
  },
  {
    id: 2,
    type: 'document',
    title: 'Sanitary Permit verified',
    text: 'The City Health Office verified your document for Bicol Scholar Residences.',
    at: minutesAgo(180),
    read: false,
    link: '/landlord/properties/2',
  },
  {
    id: 3,
    type: 'message',
    title: 'New message from Andrea Lopez',
    text: 'I also want to ask about the curfew.',
    at: minutesAgo(300),
    read: false,
    link: '/landlord/messages',
  },
  {
    id: 4,
    type: 'reminder',
    title: 'Mayor’s Permit expires in 30 days',
    text: 'Renew it for Casa Verde Residences to keep your listing active.',
    at: minutesAgo(1500),
    read: true,
    link: '/landlord/properties/1',
  },
  {
    id: 5,
    type: 'document',
    title: 'Registration received',
    text: 'Your application for Bicol Scholar Residences was sent to the LGU for review.',
    at: minutesAgo(4300),
    read: true,
    link: '/landlord/properties/2',
  },
]

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : SAMPLE
  } catch {
    return SAMPLE
  }
}

export function NotificationsProvider({ children }) {
  const [items, setItems] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      // storage unavailable, keep working in memory
    }
  }, [items])

  const notifications = [...items].sort((a, b) => new Date(b.at) - new Date(a.at))
  const unreadCount = items.filter((n) => !n.read).length

  function markRead(id) {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  function markAllRead() {
    setItems((list) => list.map((n) => ({ ...n, read: true })))
  }

  return (
    <NotificationsContext.Provider
      value={{ notifications, unreadCount, markRead, markAllRead }}
    >
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationsContext)
}