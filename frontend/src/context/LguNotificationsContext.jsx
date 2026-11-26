import { createContext, useContext, useEffect, useState } from 'react'
import { useLgu } from './LguContext'
import { addDays, complianceState } from '../data/complianceUtils'
import { formatDate, todayISO } from '../data/lguData'

const LguNotificationsContext = createContext(null)
const KEY = 'ndc_lgu_notifications'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// Notifications are built from the live review data.
// TODO: replace with notifications from the Laravel API once the backend is ready
function build(applications, reviewOf) {
  const items = []

  applications.forEach((a) => {
    const review = reviewOf(a.id)

    if (a.status === 'Under review') {
      items.push({
        id: `app-${a.id}`,
        type: 'document',
        title: `New application: ${a.name}`,
        text: `Submitted by ${a.owner}. Waiting for review.`,
        at: `${a.submittedAt}T09:00:00`,
        link: `/lgu/applications/${a.id}`,
      })
    }

    if (a.status === 'Approved') {
      const { state, days } = complianceState(review.expiry)
      const soonest = [review.expiry.building, review.expiry.fire].filter(Boolean).sort()[0]

      if (state === 'Expiring soon') {
        items.push({
          id: `expiry-${a.id}-${review.expiry.building}-${review.expiry.fire}`,
          type: 'reminder',
          title: `${a.name}: compliance expires in ${days} ${days === 1 ? 'day' : 'days'}`,
          text: `Expires on ${formatDate(soonest)}. You can remind ${a.owner} from Compliance records.`,
          at: `${addDays(soonest, -60)}T09:00:00`,
          link: '/lgu/compliance',
        })
      }
      if (state === 'Expired') {
        items.push({
          id: `expired-${a.id}-${soonest}`,
          type: 'reminder',
          title: `${a.name}: compliance expired`,
          text: `It expired on ${formatDate(soonest)}.`,
          at: `${soonest}T09:00:00`,
          link: '/lgu/compliance',
        })
      }
    }

    review.violations
      .filter((v) => v.status === 'Open')
      .forEach((v) => {
        const overdue = v.deadline < todayISO()
        items.push({
          id: `violation-${a.id}-${v.id}`,
          type: 'violation',
          title: `${overdue ? 'Violation overdue' : 'Open violation'}: ${a.name}`,
          text: `${v.text} · Deadline ${formatDate(v.deadline)}`,
          at: overdue ? `${v.deadline}T09:00:00` : v.at,
          link: `/lgu/applications/${a.id}`,
        })
      })
  })

  return items.sort((x, y) => new Date(y.at) - new Date(x.at))
}

export function LguNotificationsProvider({ children }) {
  const { applications, reviewOf } = useLgu()
  const [readIds, setReadIds] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(readIds))
    } catch {
      // storage unavailable, keep working in memory
    }
  }, [readIds])

  const notifications = build(applications, reviewOf).map((n) => ({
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
    <LguNotificationsContext.Provider
      value={{ notifications, unreadCount, markRead, markAllRead }}
    >
      {children}
    </LguNotificationsContext.Provider>
  )
}

export function useLguNotifications() {
  return useContext(LguNotificationsContext)
}