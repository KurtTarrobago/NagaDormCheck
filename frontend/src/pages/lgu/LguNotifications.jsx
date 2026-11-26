import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NotificationItem from '../../components/NotificationItem'
import { useLguNotifications } from '../../context/LguNotificationsContext'

export default function LguNotifications() {
  const { notifications, unreadCount, markRead, markAllRead } = useLguNotifications()
  const [tab, setTab] = useState('all')
  const navigate = useNavigate()

  const shown = tab === 'unread' ? notifications.filter((n) => !n.read) : notifications

  function handleSelect(notification) {
    markRead(notification.id)
    navigate(notification.link)
  }

  const tabClass = (name) =>
    `rounded-full px-4 py-1.5 text-[11px] font-semibold ${
      tab === name ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`

  return (
    <section className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-1 text-xs text-slate-500">
            New applications, expiring permits, and violations that need follow-up.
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

      <div className="flex gap-2 border-b border-slate-100 px-5 pb-4">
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
  )
}