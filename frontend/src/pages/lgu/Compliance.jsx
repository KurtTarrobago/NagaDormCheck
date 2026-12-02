import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, ChevronRight, Search } from 'lucide-react'
import ApplicationThumb from '../../components/ApplicationThumb'
import { complianceState, daysUntil, plural } from '../../data/complianceUtils'
import { formatDate } from '../../data/lguData'
import { useLgu } from '../../context/LguContext'

const KEY = 'ndc_lgu_reminders'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Compliant', label: 'Compliant' },
  { id: 'Expiring soon', label: 'Expiring soon' },
  { id: 'Expired', label: 'Expired' },
  { id: 'violations', label: 'Has violations' },
]

const STATE_STYLES = {
  Compliant: 'bg-green-50 border-green-300 text-green-800',
  'Expiring soon': 'bg-amber-50 border-amber-300 text-amber-800',
  Expired: 'bg-red-50 border-red-300 text-red-800',
  'Not set': 'bg-slate-100 border-slate-300 text-slate-700',
}

const COLUMNS =
  'md:grid md:grid-cols-[2.2fr_1.2fr_1.2fr_1.1fr_.8fr_1.4fr] md:items-center md:gap-4'

function loadReminders() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function DateCell({ date }) {
  if (!date) return <p className="text-xs text-slate-400">Not set</p>
  const days = daysUntil(date)
  const note =
    days < 0
      ? `Expired ${plural(-days, 'day')} ago`
      : days === 0
        ? 'Expires today'
        : `${plural(days, 'day')} left`
  const tone = days < 0 ? 'text-red-600' : days <= 60 ? 'text-amber-700' : 'text-slate-500'

  return (
    <div>
      <p className="text-xs text-slate-800">{formatDate(date)}</p>
      <p className={`text-[10px] ${tone}`}>{note}</p>
    </div>
  )
}

export default function Compliance() {
  const { applications, reviewOf } = useLgu()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [reminders, setReminders] = useState(loadReminders)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(reminders))
    } catch {
      // storage unavailable, keep working in memory
    }
  }, [reminders])

  const records = applications
    .filter((a) => a.status === 'Approved')
    .map((a) => {
      const expiry = reviewOf(a.id).expiry
      return { ...a, expiry, ...complianceState(expiry) }
    })
    .sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity))

  const matches = (r, id) => (id === 'violations' ? r.openViolations > 0 : r.state === id)
  const count = (id) => (id === 'all' ? records.length : records.filter((r) => matches(r, id)).length)

  const term = search.trim().toLowerCase()
  const rows = records.filter((r) => {
    if (filter !== 'all' && !matches(r, filter)) return false
    if (!term) return true
    return `${r.name} ${r.owner} ${r.ref}`.toLowerCase().includes(term)
  })

  // TODO: send a real email or SMS through the Laravel API once the backend is ready
  function remind(id) {
    setReminders((r) => ({ ...r, [id]: new Date().toISOString() }))
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Compliance records</h1>
            <p className="mt-1 text-xs text-slate-500">
              Track permit expiries and violations for every approved property.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search property, owner, or reference"
              aria-label="Search compliance records"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-brand"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`rounded-full px-4 py-1.5 text-[11px] font-semibold ${
                filter === f.id
                  ? 'bg-brand text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {f.label} ({count(f.id)})
            </button>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-slate-500">
          Reminders are recorded here for now. Email and SMS are sent once the backend is
          connected.
        </p>
      </div>

      <div
        className={`hidden bg-slate-50 px-5 py-2.5 text-[11px] font-semibold text-slate-500 ${COLUMNS}`}
      >
        <span>Property</span>
        <span>Building expiry</span>
        <span>Fire safety expiry</span>
        <span>Status</span>
        <span>Violations</span>
        <span />
      </div>

      {rows.length === 0 ? (
        <p className="px-5 py-12 text-center text-xs text-slate-500">
          No records match this view.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((r) => {
            const reminded = reminders[r.id]
            return (
              <li key={r.id} className={`flex flex-col gap-3 px-5 py-3.5 ${COLUMNS}`}>
                <Link
                  to={`/lgu/applications/${r.id}`}
                  className="flex items-center gap-3 hover:opacity-80"
                >
                  <ApplicationThumb src={r.image} alt={r.name} className="h-11 w-11" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{r.name}</p>
                    <p className="truncate text-[11px] text-brand">
                      {r.ref} · {r.owner}
                    </p>
                  </div>
                </Link>

                <DateCell date={r.expiry.building} />
                <DateCell date={r.expiry.fire} />

                <div>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATE_STYLES[r.state]}`}
                  >
                    {r.state}
                  </span>
                </div>

                <p
                  className={`text-xs ${
                    r.openViolations > 0 ? 'font-semibold text-red-600' : 'text-slate-500'
                  }`}
                >
                  {r.openViolations > 0 ? `${r.openViolations} open` : 'None'}
                </p>

                <div className="flex flex-wrap items-center gap-3 md:justify-end">
                  {r.state !== 'Compliant' && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => remind(r.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-brand hover:bg-slate-50"
                      >
                        <BellRing size={13} />
                        {reminded ? 'Remind again' : 'Remind owner'}
                      </button>
                      {reminded && (
                        <p className="mt-1 text-[10px] text-slate-500" role="status">
                          Reminded {formatDate(reminded)}
                        </p>
                      )}
                    </div>
                  )}
                  <Link
                    to={`/lgu/applications/${r.id}`}
                    aria-label={`Open ${r.name}`}
                    className="text-brand hover:text-brand-dark"
                  >
                    <ChevronRight size={16} />
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}