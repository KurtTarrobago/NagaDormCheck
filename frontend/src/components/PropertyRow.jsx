import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'

const STATUS_STYLES = {
  Verified: 'bg-green-200 border-green-600 text-green-900',
  Pending: 'bg-yellow-200 border-yellow-600 text-yellow-900',
}

export default function PropertyRow({ property }) {
  return (
    <li>
      <Link
        to={`/landlord/properties/${property.id}`}
        className="flex items-center gap-4 rounded-md py-3 hover:bg-slate-50"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy text-white">
          <Building2 size={16} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-slate-900">{property.name}</p>
          <p className="text-[10px] text-slate-500">{property.area}</p>
        </div>

        <div className="hidden w-28 sm:block">
          <p className="text-xs font-semibold text-slate-900">
            {property.bedsAvailable}/{property.bedsTotal}
          </p>
          <p className="text-[10px] text-slate-500">Available Beds</p>
        </div>

        <div className="hidden w-24 sm:block">
          <p className="text-xs font-semibold text-slate-900">
            ₱{property.price.toLocaleString()}
          </p>
          <p className="text-[10px] text-slate-500">Per month</p>
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[property.status]}`}
        >
          {property.status}
        </span>
      </Link>
    </li>
  )
}