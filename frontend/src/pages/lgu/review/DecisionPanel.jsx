import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { REVIEW_DOCUMENTS, formatDate } from '../../../data/lguData'
import { useLgu } from '../../../context/LguContext'

function CheckRow({ label, ok }) {
  return (
    <li className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2">
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          ok ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'
        }`}
      >
        {ok ? <Check size={12} /> : <X size={12} />}
      </span>
      <span className="text-[11px] text-slate-700">{label}</span>
    </li>
  )
}

export default function DecisionPanel({ app, review }) {
  const { decide } = useLgu()
  const [remarks, setRemarks] = useState('')
  const [error, setError] = useState('')

  const latest = (area) => review.inspections.find((i) => i.area === area)
  const checks = [
    {
      label: 'All documents verified',
      ok: REVIEW_DOCUMENTS.every((d) => review.docs[d.id]),
    },
    { label: 'Building inspection passed', ok: latest('Building review')?.result === 'Passed' },
    { label: 'Fire safety inspection passed', ok: latest('Fire safety')?.result === 'Passed' },
    { label: 'No open violations', ok: review.violations.every((v) => v.status !== 'Open') },
  ]
  const ready = checks.every((c) => c.ok)
  const decided = app.status !== 'Under review'

  function handle(kind) {
    if (kind !== 'approve' && !remarks.trim()) {
      setError('Add remarks for the owner first.')
      return
    }
    if (kind === 'reject' && !window.confirm('Reject this application? The owner will be told.')) {
      return
    }
    setError('')
    decide(app.id, kind, remarks.trim())
  }

  const outcome = {
    Approved: {
      title: 'Approved and published',
      text: review.expiry.building
        ? `It now appears in the public directory. Compliance expires on ${formatDate(review.expiry.building)}.`
        : 'It now appears in the public directory.',
    },
    'Needs correction': { title: 'Correction requested', text: review.remarks },
    Rejected: { title: 'Application rejected', text: review.remarks },
  }[app.status]

  return (
    <div>
      <h2 className="text-sm font-bold text-slate-900">LGU decision</h2>
      <p className="mt-1 text-[11px] text-slate-500">Complete the checklist before approving.</p>

      <ul className="mt-3 space-y-2">
        {checks.map((c) => (
          <CheckRow key={c.label} {...c} />
        ))}
      </ul>

      {decided ? (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4" role="status">
          <p className="text-xs font-bold text-slate-900">{outcome.title}</p>
          {outcome.text && <p className="mt-1 text-[11px] text-slate-600">{outcome.text}</p>}
        </div>
      ) : (
        <>
          <label
            htmlFor="remarks"
            className="mt-5 block text-[11px] font-semibold text-slate-800"
          >
            Remarks to owner
          </label>
          <textarea
            id="remarks"
            rows={4}
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value)
              setError('')
            }}
            placeholder="Required for corrections or rejection"
            className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-xs outline-none placeholder:text-slate-400 focus:border-brand ${
              error ? 'border-red-500' : 'border-slate-200'
            }`}
          />
          {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}

          <div className="mt-3 space-y-2">
            <button
              type="button"
              disabled={!ready}
              onClick={() => handle('approve')}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Check size={14} />
              Approve and publish
            </button>
            <button
              type="button"
              onClick={() => handle('correction')}
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Request correction
            </button>
            <button
              type="button"
              onClick={() => handle('reject')}
              className="w-full rounded-lg border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Reject application
            </button>
          </div>
        </>
      )}

      <p className="mt-5 rounded-xl bg-blue-50 p-3 text-[11px] leading-relaxed text-slate-700">
        Approved properties appear in the public boarder directory with their status,
        availability, occupancy, price, and violations. Approval sets both compliance expiries
        one year from today.
      </p>
    </div>
  )
}