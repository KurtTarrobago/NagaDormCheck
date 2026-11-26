import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import AccommodationCard from '../../components/AccommodationCard'
import { ACCOMMODATIONS } from '../../data/accommodations'
import { useBoarder } from '../../context/BoarderContext'

export default function SavedRooms() {
  const { savedIds } = useBoarder()
  const rooms = ACCOMMODATIONS.filter((a) => savedIds.includes(a.id))

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/boarder"
        className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft size={14} />
        Back to accommodations
      </Link>

      <h1 className="mt-3 text-2xl font-bold text-slate-900">Saved Rooms</h1>
      <p className="mt-1 text-xs text-slate-500">
        Keep your favorite boarding houses together and compare them when you’re ready.
      </p>

      {rooms.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-900">No saved rooms yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Tap the heart on any accommodation to keep it here.
          </p>
          <Link
            to="/boarder"
            className="mt-4 inline-block rounded-md bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-dark"
          >
            Browse rooms
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {rooms.map((item) => (
            <AccommodationCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}