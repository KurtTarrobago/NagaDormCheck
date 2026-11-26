import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MailOpen } from 'lucide-react'
import { STAFF_NAME, formatDate } from '../../data/lguData'
import { useLgu } from '../../context/LguContext'

export default function ActivityLog() {
  const { activity, unreadCount, markRead, markUnread, markAllRead } = useLgu()
  const [tab, setTab] = useState('all')

  const shown = tab === 'unread' ? activity.filter((e) => e.unread) : activity

  const tabClass = (name) =>
    `rounded-full px-4 py-1.5 text-[11px] font-semibold ${
      tab === name ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`

  return (
    <section className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Complete activity log</h1>
          <p className="mt-1 text-xs text-slate-500">Owner submissions and LGU actions.</p>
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
          {tab === 'unread' ? 'You’re all caught up.' : 'No activity yet.'}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {shown.map((e) => (
            <li
              key={e.id}
              className={`flex items-start gap-3 px-5 py-3 ${e.unread ? 'bg-brand-light' : ''}`}
            >
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                  e.unread ? 'bg-brand' : 'border-2 border-slate-300'
                }`}
              />

              <Link
                to={`/lgu/applications/${e.appId}`}
                onClick={() => markRead(e.id)}
                className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs text-slate-900 ${
                      e.unread ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {e.unread && <span className="sr-only">Unread: </span>}
                    {e.title} · {e.appName}
                  </p>
                  <p className="text-[11px] text-slate-600">{e.text}</p>
                </div>
                <div className="shrink-0 text-[10px] font-semibold text-slate-400 sm:text-right">
                  <p>{e.by === STAFF_NAME ? `LGU · ${e.by}` : e.by}</p>
                  <p>{formatDate(e.at)}</p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => (e.unread ? markRead(e.id) : markUnread(e.id))}
                aria-label={e.unread ? 'Mark as read' : 'Mark as unread'}
                title={e.unread ? 'Mark as read' : 'Mark as unread'}
                className="mt-0.5 shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-brand"
              >
                {e.unread ? <MailOpen size={15} /> : <Mail size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}