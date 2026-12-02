import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { ChevronRight, Search } from 'lucide-react'
import ApplicationThumb from '../../components/ApplicationThumb'
import { STATUS_STYLES, formatDate } from '../../data/lguData'
import { useLgu } from '../../context/LguContext'

const FILTERS = [
  { id: 'awaiting', label: 'Awaiting review', status: 'Under review' },
  { id: 'correction', label: 'Needs correction', status: 'Needs correction' },
  { id: 'approved', label: 'Approved', status: 'Approved' },
  { id: 'all', label: 'All', status: null },
]

const COLUMNS = 'md:grid md:grid-cols-[2.2fr_1.3fr_1.1fr_1.2fr_auto] md:items-center md:gap-4'

export default function Applications() {
  const { applications } = useLgu()
  const [filter, setFilter] = useState('awaiting')
  const [search, setSearch] = useState('')

  const status = FILTERS.find((f) => f.id === filter).status
  const term = search.trim().toLowerCase()

  const rows = applications
    .filter((a) => {
      if (status && a.status !== status) return false
      if (!term) return true
      return `${a.name} ${a.owner} ${a.ref}`.toLowerCase().includes(term)
    })
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Registration applications</h1>
              <p className="mt-1 text-xs text-slate-500">
                Select an application to open it in a focused review window.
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
                aria-label="Search applications"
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
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`hidden bg-slate-50 px-5 py-2.5 text-[11px] font-semibold text-slate-500 ${COLUMNS}`}
        >
          <span>Property</span>
          <span>Owner</span>
          <span>Submitted</span>
          <span>Status</span>
          <span className="w-24" />
        </div>

        {rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-xs text-slate-500">
            No applications match this view.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((a) => (
              <li key={a.id}>
                <Link
                  to={`/lgu/applications/${a.id}`}
                  className={`flex flex-col gap-2 px-5 py-3.5 hover:bg-slate-50 ${COLUMNS}`}
                >
                  <div className="flex items-center gap-3">
                    <ApplicationThumb src={a.image} alt={a.name} className="h-11 w-11" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{a.name}</p>
                      <p className="truncate text-[11px] text-brand">
                        {a.ref} · {a.barangay}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700">{a.owner}</p>
                  <p className="text-xs text-slate-700">{formatDate(a.submittedAt)}</p>
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[a.status]}`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <span className="flex w-24 items-center justify-end gap-1 text-xs font-semibold text-brand">
                    Open review
                    <ChevronRight size={14} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Outlet />
    </>
  )
}