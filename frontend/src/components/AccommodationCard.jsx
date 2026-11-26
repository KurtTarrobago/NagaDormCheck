import { Link } from 'react-router-dom'
import { Heart, MapPin, Star, Users } from 'lucide-react'
import { useBoarder } from '../context/BoarderContext'

const STATUS_STYLES = {
  Verified: 'bg-green-200 border-green-600 text-green-900',
  Pending: 'bg-yellow-200 border-yellow-600 text-yellow-900',
}

export default function AccommodationCard({ item }) {
  const { savedIds, toggleSaved } = useBoarder()
  const saved = savedIds.includes(item.id)

  return (
    <article className="relative overflow-hidden rounded-2xl bg-white shadow-md">
      <Link to={`/boarder/rooms/${item.id}`} className="block">
        <div
          className="h-40 bg-slate-300 bg-cover bg-center"
          style={{ backgroundImage: `url('${item.image}')` }}
        >
          <span
            className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[item.status]}`}
          >
            {item.status}
          </span>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-brand">{item.type}</span>
            <span className="flex items-center gap-1 text-[11px] text-slate-700">
              <Star size={12} className="fill-yellow-400 text-yellow-400" />
              {item.rating}
              <span className="text-slate-400">({item.reviews})</span>
            </span>
          </div>

          <h3 className="mt-1 text-sm font-semibold text-slate-900">{item.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
            <MapPin size={12} />
            {item.location}
          </p>

          <div className="mt-3 flex items-end justify-between border-t border-slate-100 pt-3">
            <div>
              <p className="text-[10px] text-slate-500">Starts at</p>
              <p className="text-lg font-bold text-slate-900">
                ₱{item.price.toLocaleString()}
                <span className="ml-1 text-[10px] font-normal text-slate-500">/ month</span>
              </p>
            </div>
            {item.bedsLeft > 0 ? (
              <span className="flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-[11px] font-medium text-green-700">
                <Users size={12} />
                {item.bedsLeft} left
              </span>
            ) : (
              <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
                Full
              </span>
            )}
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleSaved(item.id)}
        aria-label={saved ? 'Remove from saved rooms' : 'Save room'}
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow"
      >
        <Heart size={15} className={saved ? 'fill-red-500 text-red-500' : 'text-slate-700'} />
      </button>
    </article>
  )
}