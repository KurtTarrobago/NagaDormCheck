import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ChevronLeft, Heart, MapPin } from 'lucide-react'
import PhotoGallery from '../../components/PhotoGallery'
import { ACCOMMODATIONS } from '../../data/accommodations'
import { useBoarder } from '../../context/BoarderContext'

const STATUS_STYLES = {
  Verified: 'bg-green-200 border-green-600 text-green-900',
  Pending: 'bg-yellow-200 border-yellow-600 text-yellow-900',
}

const peso = (n) => `₱${n.toLocaleString()}`

function todayString() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function ratingLabel(rating) {
  if (rating >= 4.5) return 'Excellent'
  if (rating >= 4) return 'Very good'
  return 'Good'
}

export default function RoomDetail() {
  const { id } = useParams()
  const { savedIds, toggleSaved, bookings, addBooking } = useBoarder()
  const item = ACCOMMODATIONS.find((a) => String(a.id) === id)

  const [moveIn, setMoveIn] = useState('')
  const [dateError, setDateError] = useState('')

  if (!item) return <Navigate to="/boarder" replace />

  const existing = bookings.find((b) => b.roomId === item.id)
  const requested = Boolean(existing)
  const saved = savedIds.includes(item.id)
  const shownMoveIn = existing ? existing.moveIn : moveIn

  const total = item.price + item.deposit
  const average = item.scores.reduce((sum, s) => sum + s.value, 0) / item.scores.length
  const full = item.bedsLeft === 0

  const lat = item.lat
  const lng = item.lng
  const mapUrl =
    `https://www.openstreetmap.org/export/embed.html?bbox=` +
    `${lng - 0.005},${lat - 0.0035},${lng + 0.005},${lat + 0.0035}` +
    `&layer=mapnik&marker=${lat},${lng}`

  function handleRequest() {
    if (!moveIn) {
      setDateError('Select a move-in date')
      return
    }
    setDateError('')
    // TODO: send this request to the Laravel API once the backend is ready
    addBooking(item.id, moveIn)
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/boarder"
        className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft size={14} />
        Back to accommodations
      </Link>

      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[item.status]}`}
          >
            {item.status}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">{item.name}</h1>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={13} className="text-brand" />
            {item.address}
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggleSaved(item.id)}
          className="flex shrink-0 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
        >
          <Heart size={14} className={saved ? 'fill-red-500 text-red-500' : ''} />
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_270px]">
        <PhotoGallery key={item.id} images={item.images} name={item.name} />

        <aside className="self-start rounded-2xl bg-white p-4 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] text-slate-500">Monthly rate</p>
              <p className="text-2xl font-bold text-slate-900">
                {peso(item.price)}
                <span className="ml-1 text-[11px] font-normal text-slate-500">/ month</span>
              </p>
            </div>
            {full ? (
              <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
                Full
              </span>
            ) : (
              <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-medium text-green-700">
                {item.bedsLeft} {item.bedsLeft === 1 ? 'slot' : 'slots'} left
              </span>
            )}
          </div>

          <label htmlFor="move-in" className="mt-4 block text-[11px] font-medium text-slate-700">
            Move-in date
          </label>
          <input
            id="move-in"
            type="date"
            min={todayString()}
            value={shownMoveIn}
            onChange={(e) => {
              setMoveIn(e.target.value)
              setDateError('')
            }}
            disabled={requested}
            className={`mt-1 w-full rounded-md border bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-brand ${
              dateError ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {dateError && <p className="mt-1 text-[11px] text-red-600">{dateError}</p>}

          <dl className="mt-4 space-y-2 rounded-md bg-slate-50 p-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Monthly rent</dt>
              <dd className="font-medium text-slate-800">{peso(item.price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Security deposit</dt>
              <dd className="font-medium text-slate-800">{peso(item.deposit)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <dt className="font-semibold text-slate-900">Move-in total</dt>
              <dd className="font-semibold text-slate-900">{peso(total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleRequest}
            disabled={full || requested}
            className="mt-4 w-full rounded-md bg-navy py-2.5 text-xs font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {full ? 'No slots available' : requested ? 'Request sent' : 'Request To Book'}
          </button>
          <p className="mt-2 text-center text-[10px] text-slate-500">
            {requested ? (
              <>
                The owner will review your request.{' '}
                <Link to="/boarder/bookings" className="font-medium text-brand hover:underline">
                  View in My Bookings
                </Link>
              </>
            ) : (
              'You won’t be charged yet'
            )}
          </p>
        </aside>
      </div>

      <section className="mt-6 rounded-2xl bg-white p-6 shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-medium uppercase text-brand">
              Hosted by {item.host}
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              A Comfortable home built for boarders
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-lg bg-amber-50 px-3 py-2">
            <span className="text-2xl font-bold text-slate-900">{item.rating}</span>
            <div className="text-[10px] leading-tight text-slate-600">
              <p className="font-medium">{ratingLabel(item.rating)}</p>
              <p>{item.reviews} reviews</p>
            </div>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-xs leading-relaxed text-slate-600">
          {item.description}
        </p>

        <h3 className="mt-6 text-xs font-semibold text-slate-900">What This Place Offers</h3>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {item.amenities.map((amenity) => (
            <li
              key={amenity}
              className="rounded-md border border-slate-200 bg-brand-light px-3 py-1.5 text-center text-[11px] text-slate-700"
            >
              {amenity}
            </li>
          ))}
        </ul>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase text-brand">Resident score</p>
                <h3 className="mt-1 text-base font-bold text-slate-900">Loved by students</h3>
              </div>
              <span className="text-3xl font-bold text-brand">{average.toFixed(1)}</span>
            </div>

            <ul className="mt-5 space-y-3">
              {item.scores.map((score) => (
                <li key={score.label}>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>{score.label}</span>
                    <span>{score.value.toFixed(1)}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-200">
                    <div
                      className="h-1.5 rounded-full bg-brand"
                      style={{ width: `${score.value * 10}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <iframe
            title={`Map of ${item.name}`}
            src={mapUrl}
            loading="lazy"
            className="h-64 w-full rounded-xl border border-slate-200 md:h-full md:min-h-64"
          />
        </div>
      </section>
    </div>
  )
} 