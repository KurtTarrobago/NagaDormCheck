import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarDays, Check, ClipboardCheck, Eye } from 'lucide-react'
import ApplicationThumb from '../../components/ApplicationThumb'
import { STATUS_STYLES } from '../../data/lguData'
import { useLgu } from '../../context/LguContext'

function StatCard({ label, value, caption, icon: Icon, tile }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-[11px] text-slate-500">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tile}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{caption}</p>
    </div>
  )
}

function Row({ item }) {
  return (
    <li>
      <Link
        to={`/lgu/applications/${item.id}`}
        className="flex items-center gap-3 rounded-xl border border-slate-100 p-2 hover:bg-slate-50"
      >
        <ApplicationThumb src={item.image} alt={item.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
          <p className="truncate text-[10px] text-slate-500">
            {item.ref} · {item.owner}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[item.status]}`}
        >
          {item.status}
        </span>
        <Eye size={16} className="shrink-0 text-brand" aria-hidden="true" />
      </Link>
    </li>
  )
}

function Panel({ title, empty, items }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Dashboard() {
  const { applications: all } = useLgu()
  const awaiting = all.filter((a) => a.status === 'Under review')
  const approved = all.filter((a) => a.status === 'Approved')
  const watchlist = all.filter((a) => a.expiring)
  const violations = all.reduce((sum, a) => sum + a.openViolations, 0)

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-brand">Naga City LGU</p>
        <h1 className="text-2xl font-bold text-slate-900">Compliance overview</h1>
        <p className="mt-1 text-xs text-slate-500">
          Review registrations, monitor expiries, and keep public records accurate.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Awaiting review"
          value={awaiting.length}
          caption="Applications to check"
          icon={ClipboardCheck}
          tile="bg-amber-50 text-amber-700"
        />
        <StatCard
          label="Approved"
          value={approved.length}
          caption="Visible to boarders"
          icon={Check}
          tile="bg-green-50 text-green-700"
        />
        <StatCard
          label="Expiring soon"
          value={watchlist.length}
          caption="Within 60 days"
          icon={CalendarDays}
          tile="bg-blue-50 text-brand"
        />
        <StatCard
          label="Open violations"
          value={violations}
          caption="Need follow-up"
          icon={AlertTriangle}
          tile="bg-red-50 text-red-600"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel
          title="Next applications"
          empty="No applications are waiting for review."
          items={awaiting}
        />
        <Panel
          title="Expiry watchlist"
          empty="No permits are close to expiring."
          items={watchlist}
        />
      </div>
    </div>
  )
}