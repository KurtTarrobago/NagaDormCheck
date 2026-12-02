import { useEffect, useState } from 'react'
import { Building2 } from 'lucide-react'
import { formatDate } from '../../../data/lguData'

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-slate-900">{value}</p>
    </div>
  )
}

export default function SummaryTab({ app, review }) {
  const [imgFailed, setImgFailed] = useState(false)
  const occupancy = Math.round(((app.beds - app.bedsOpen) / app.beds) * 100)

  useEffect(() => {
    setImgFailed(false)
  }, [app.id])

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {app.image && !imgFailed ? (
          <img
            src={app.image}
            alt={app.name}
            onError={() => setImgFailed(true)}
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 items-center justify-center bg-blue-50 text-brand/60">
            <Building2 size={36} />
          </div>
        )}
        <div className="p-5">
          <p className="text-[11px] font-semibold text-brand">{app.type}</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{app.name}</h2>
          <p className="mt-1 text-xs text-slate-500">{app.address}</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-700">{app.description}</p>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Owner" value={app.owner} />
        <Stat label="Contact" value={app.contact} />
        <Stat label="Capacity" value={`${app.rooms} rooms · ${app.beds} beds`} />
        <Stat label="Occupancy" value={`${occupancy}%`} />
        <Stat label="Available beds" value={app.bedsOpen} />
        <Stat label="Monthly rate" value={`₱${app.rate.toLocaleString()}`} />
        <Stat
          label="Building expiry"
          value={review.expiry.building ? formatDate(review.expiry.building) : 'Not set'}
        />
        <Stat
          label="Fire safety expiry"
          value={review.expiry.fire ? formatDate(review.expiry.fire) : 'Not set'}
        />
      </div>
    </div>
  )
}