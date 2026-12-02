import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'

const STATUS_STYLES = {
  Verified: 'bg-green-200 border-green-600 text-green-900',
  Pending: 'bg-yellow-200 border-yellow-600 text-yellow-900',
}

function getSavedCover(property) {
  try {
    const raw = localStorage.getItem('ndc_landlord_property_photos')
    if (raw) {
      const map = JSON.parse(raw)
      if (Array.isArray(map[property.id]) && map[property.id].length > 0) {
        return map[property.id][0]
      }
    }
  } catch {
    // ignore storage read issues
  }
  return property.image || property.images?.[0] || ''
}

export default function PropertyRow({ property }) {
  const [imgFailed, setImgFailed] = useState(false)
  const thumb = getSavedCover(property)

  return (
    <li>
      <Link
        to={`/landlord/properties/${property.id}`}
        className="flex items-center gap-4 rounded-md px-2 py-3 hover:bg-slate-50"
      >
        {thumb && !imgFailed ? (
          <img
            src={thumb}
            alt={property.name}
            onError={() => setImgFailed(true)}
            className="h-11 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-navy text-white">
            <Building2 size={18} />
          </div>
        )}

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