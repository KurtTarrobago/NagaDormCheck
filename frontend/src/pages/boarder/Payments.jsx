import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Info } from 'lucide-react'
import Field from '../../components/Field'
import { ACCOMMODATIONS } from '../../data/accommodations'
import { useBoarder } from '../../context/BoarderContext'

const METHODS = ['Cash', 'GCash', 'Bank transfer']
const peso = (n) => `₱${n.toLocaleString()}`

function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function formatDay(value) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function Summary({ label, value, caption }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{caption}</p>
    </div>
  )
}

export default function Payments() {
  const { bookings, payments, reportPayment } = useBoarder()
  const [openId, setOpenId] = useState(null)
  const [form, setForm] = useState({ method: 'Cash', date: '', reference: '' })
  const [errors, setErrors] = useState({})

  const rows = bookings
    .map((b) => {
      const room = ACCOMMODATIONS.find((a) => a.id === b.roomId)
      if (!room) return null
      return { booking: b, room, total: room.price + room.deposit, payment: payments[b.id] }
    })
    .filter(Boolean)

  const due = rows.filter((r) => !r.payment).reduce((sum, r) => sum + r.total, 0)
  const reported = rows.filter((r) => r.payment).reduce((sum, r) => sum + r.total, 0)

  function open(id) {
    setOpenId(id)
    setForm({ method: 'Cash', date: '', reference: '' })
    setErrors({})
  }

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }))
      setErrors((er) => ({ ...er, [field]: undefined }))
    }
  }

  function handleSubmit(e, row) {
    e.preventDefault()
    if (!form.date) {
      setErrors({ date: 'Select the date you paid' })
      return
    }
    // TODO: send this to the Laravel API once the backend is ready
    reportPayment(row.booking.id, {
      method: form.method,
      date: form.date,
      reference: form.reference.trim(),
      amount: row.total,
    })
    setOpenId(null)
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
      <p className="mt-1 text-xs text-slate-500">
        See what you owe for each booking request and record what you’ve paid.
      </p>

      <div className="mt-4 flex gap-3 rounded-xl bg-blue-50 p-4 text-slate-700">
        <Info size={16} className="mt-0.5 shrink-0 text-brand" />
        <p className="text-[11px] leading-relaxed">
          NagaDormCheck doesn’t process payments. Pay the owner directly when you move in, then
          record it here so both of you have a copy. The owner confirms it later.
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Summary label="Due at move-in" value={peso(due)} caption="Rent plus deposit, not yet paid" />
        <Summary label="Reported paid" value={peso(reported)} caption="Waiting for owner confirmation" />
        <Summary label="Booking requests" value={rows.length} caption="With a payment record" />
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-900">Nothing to pay yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Charges appear here after you send a booking request.
          </p>
          <Link
            to="/boarder"
            className="mt-4 inline-block rounded-md bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-dark"
          >
            Browse rooms
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((row) => {
            const { booking, room, total, payment } = row
            return (
              <li key={booking.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{room.name}</p>
                    <p className="text-[11px] text-slate-500">
                      Request #{booking.requestNo} · Move-in {formatDay(booking.moveIn)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      payment
                        ? 'border-green-300 bg-green-50 text-green-800'
                        : 'border-amber-300 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {payment ? 'Reported paid' : 'Due at move-in'}
                  </span>
                </div>

                <dl className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Monthly rent</dt>
                    <dd className="font-medium text-slate-800">{peso(room.price)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Security deposit</dt>
                    <dd className="font-medium text-slate-800">{peso(room.deposit)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2">
                    <dt className="font-semibold text-slate-900">Move-in total</dt>
                    <dd className="font-semibold text-slate-900">{peso(total)}</dd>
                  </div>
                </dl>

                {payment ? (
                  <p className="mt-3 text-[11px] text-slate-600" role="status">
                    Paid via {payment.method} on {formatDay(payment.date)}
                    {payment.reference ? ` · Ref ${payment.reference}` : ''}. Waiting for the owner
                    to confirm.
                  </p>
                ) : openId === booking.id ? (
                  <form
                    onSubmit={(e) => handleSubmit(e, row)}
                    noValidate
                    className="mt-4 grid gap-4 sm:grid-cols-3"
                  >
                    <Field as="select" label="Method" value={form.method} onChange={set('method')}>
                      {METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </Field>
                    <Field
                      label="Date paid"
                      type="date"
                      max={todayISO()}
                      value={form.date}
                      onChange={set('date')}
                      error={errors.date}
                    />
                    <Field
                      label="Reference (optional)"
                      placeholder="Receipt or transaction no."
                      value={form.reference}
                      onChange={set('reference')}
                    />
                    <div className="flex gap-3 sm:col-span-3">
                      <button
                        type="submit"
                        className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
                      >
                        Save payment record
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenId(null)}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => open(booking.id)}
                    className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-brand hover:bg-slate-50"
                  >
                    I’ve paid, record it
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}