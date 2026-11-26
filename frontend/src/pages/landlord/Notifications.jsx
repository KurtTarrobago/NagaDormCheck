import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NotificationItem from '../../components/NotificationItem'
import { useNotifications } from '../../context/NotificationsContext'

export default function Notifications() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [tab, setTab] = useState('all')
  const navigate = useNavigate()

  const shown = tab === 'unread' ? notifications.filter((n) => !n.read) : notifications

  function handleSelect(notification) {
    markRead(notification.id)
    navigate(notification.link)
  }

  const tabClass = (name) =>
    `rounded-full px-3 py-1.5 text-[11px] font-semibold ${
      tab === name ? 'bg-navy text-white' : 'text-slate-600 hover:bg-slate-100'
    }`

  return (
    <div className="mx-auto max-w-5xl">
      <section className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 p-5">
          <div>
            <h1 className="text-sm font-bold text-slate-900">Notifications</h1>
            <p className="text-[10px] text-slate-500">
              Updates from the LGU, boarders, and your permit reminders.
            </p>
          </div>
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="text-[11px] font-semibold text-brand hover:underline disabled:cursor-not-allowed disabled:text-slate-300 disabled:no-underline"
          >
            Mark all as read
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-100 px-5 pb-3">
          <button
            type="button"
            onClick={() => setTab('all')}
            aria-pressed={tab === 'all'}
            className={tabClass('all')}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setTab('unread')}
            aria-pressed={tab === 'unread'}
            className={tabClass('unread')}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {shown.length === 0 ? (
          <p className="px-5 py-12 text-center text-xs text-slate-500">
            {tab === 'unread' ? 'You’re all caught up.' : 'You have no notifications.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((n) => (
              <li key={n.id}>
                <NotificationItem notification={n} onSelect={handleSelect} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}