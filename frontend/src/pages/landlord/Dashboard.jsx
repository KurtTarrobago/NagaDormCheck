import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import PropertyRow from '../../components/PropertyRow'
import { REGISTRATION_STEPS } from '../../data/landlordProperties'
import { useLandlord } from '../../context/LandlordContext'

function StatCard({ label, value, caption }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-[10px] text-slate-500">{caption}</p>
    </div>
  )
}

function StatusTracker({ stage }) {
  const lastIndex = REGISTRATION_STEPS.length - 1

  return (
    <div className="relative mt-6 flex justify-between">
      <div className="absolute left-4 right-4 top-3 h-0.5 bg-slate-200">
        <div
          className="h-0.5 bg-brand"
          style={{ width: `${(stage / lastIndex) * 100}%` }}
        />
      </div>

      {REGISTRATION_STEPS.map((step, index) => {
        const done = index < stage || stage === lastIndex
        const current = index === stage && stage !== lastIndex
        return (
          <div key={step} className="relative z-10 flex w-20 flex-col items-center">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-medium ${
                done
                  ? 'border-brand bg-brand text-white'
                  : current
                    ? 'border-brand bg-white text-brand'
                    : 'border-slate-300 bg-white text-slate-400'
              }`}
            >
              {done ? <Check size={12} /> : index + 1}
            </div>
            <p className="mt-2 text-[10px] text-slate-600">{step}</p>
          </div>
        )
      })}
    </div>
  )
}

export default function Dashboard() {
  const { properties } = useLandlord()
  const listed = properties.filter((p) => p.status === 'Verified').length
  const pending = properties.filter((p) => p.status === 'Pending')
  const openBeds = properties.reduce((sum, p) => sum + p.bedsAvailable, 0)

  // The tracker follows the first property that is still pending
  const tracked = pending[0]

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Registered properties"
          value={properties.length}
          caption="Across Naga City"
        />
        <StatCard label="Publicly listed" value={listed} caption="Approved by the LGU" />
        <StatCard label="Open beds" value={openBeds} caption="Available to boarders" />
        <StatCard
          label="Action items"
          value={pending.length}
          caption="Docs or agency updates"
        />
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">My Registrations</h2>
        <p className="text-[10px] text-slate-500">Track approval status and public visibility.</p>
        <ul className="mt-3 divide-y divide-slate-100">
          {properties.map((property) => (
            <PropertyRow key={property.id} property={property} />
          ))}
        </ul>
      </section>

      {tracked && (
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">My Registrations</h2>
              <p className="text-[10px] text-slate-500">
                Track approval status and public visibility.
              </p>
              <p className="mt-1 text-[10px] text-slate-400">{tracked.name}</p>
            </div>
            <span className="rounded-full border border-yellow-600 bg-yellow-200 px-2.5 py-0.5 text-[10px] font-medium text-yellow-900">
              Pending
            </span>
          </div>

          <StatusTracker stage={tracked.stage} />

          <Link
            to="/landlord/properties"
            className="mt-6 block rounded-md border border-slate-200 py-2 text-center text-[11px] font-medium text-slate-700 hover:bg-slate-50"
          >
            View full status
          </Link>
        </section>
      )}
    </div>
  )
}