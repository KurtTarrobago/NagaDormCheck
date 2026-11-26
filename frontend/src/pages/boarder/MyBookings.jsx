import { Link } from 'react-router-dom'
import { ChevronLeft, MapPin } from 'lucide-react'
import { ACCOMMODATIONS } from '../../data/accommodations'
import { useBoarder } from '../../context/BoarderContext'

function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function Stat({ value, label }) {
  return (
    <div>
      <p className="text-[11px] font-semibold text-slate-900">{value}</p>
      <p className="text-[10px] text-slate-500">{label}</p>
    </div>
  )
}

export default function MyBookings() {
  const { bookings } = useBoarder()

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/boarder"
        className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft size={14} />
        Back to accommodations
      </Link>

      <h1 className="mt-3 text-2xl font-bold text-slate-900">My Bookings</h1>
      <p className="mt-1 text-xs text-slate-500">
        Track requests, move-in details, and current accommodation agreements.
      </p>

      {bookings.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-900">No booking requests yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Open a room and choose “Request To Book” to see it here.
          </p>
          <Link
            to="/boarder"
            className="mt-4 inline-block rounded-md bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-dark"
          >
            Browse rooms
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {bookings.map((booking) => {
            const room = ACCOMMODATIONS.find((a) => a.id === booking.roomId)
            if (!room) return null

            return (
              <article
                key={booking.id}
                className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-md sm:flex-row"
              >
                <div
                  className="h-36 rounded-lg bg-slate-300 bg-cover bg-center sm:h-auto sm:w-44 sm:shrink-0"
                  style={{ backgroundImage: `url('${room.image}')` }}
                />

                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-orange-300 bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-orange-700">
                        {booking.status}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Request #{booking.requestNo}
                      </span>
                    </div>
                    <h2 className="mt-2 text-sm font-bold text-slate-900">{room.name}</h2>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin size={12} />
                      {room.location}, Naga City
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4">
                    <div className="flex gap-6">
                      <Stat value={formatDate(booking.moveIn)} label="Move-in" />
                      <Stat value={room.type} label="Room type" />
                      <Stat value={`₱${room.price.toLocaleString()}`} label="Monthly rate" />
                    </div>
                    <Link
                      to={`/boarder/rooms/${room.id}`}
                      className="rounded-md bg-brand px-4 py-2 text-[11px] font-medium text-white hover:bg-brand-dark"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}