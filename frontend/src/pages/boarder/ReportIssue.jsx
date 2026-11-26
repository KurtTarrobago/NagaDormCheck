import { useState } from 'react'
import { Check } from 'lucide-react'
import Field from '../../components/Field'
import { ACCOMMODATIONS } from '../../data/accommodations'
import { useBoarder } from '../../context/BoarderContext'

const CATEGORIES = [
  'Safety hazard',
  'Listing information is wrong',
  'Maintenance or repairs',
  'Owner conduct',
  'Noise or neighbors',
  'Other',
]

const MAX_SIZE = 10 * 1024 * 1024
const EVIDENCE_TYPES = ['image/jpeg', 'image/png']
const EMPTY = { propertyId: '', category: '', details: '' }

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function ReportIssue() {
  const { reports, addReport } = useBoarder()
  const [form, setForm] = useState(EMPTY)
  const [evidence, setEvidence] = useState(null)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState('')

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }))
      setErrors((er) => ({ ...er, [field]: undefined }))
      setDone('')
    }
  }

  function handleFile(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!EVIDENCE_TYPES.includes(file.type)) {
      setErrors((er) => ({ ...er, evidence: 'Use a JPG or PNG photo' }))
      return
    }
    if (file.size > MAX_SIZE) {
      setErrors((er) => ({ ...er, evidence: `${file.name} is larger than 10 MB` }))
      return
    }
    setEvidence(file)
    setErrors((er) => ({ ...er, evidence: undefined }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = {}
    if (!form.propertyId) found.propertyId = 'Select the property'
    if (!form.category) found.category = 'Select a category'
    if (form.details.trim().length < 20) {
      found.details = 'Please describe the issue in at least 20 characters'
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const property = ACCOMMODATIONS.find((a) => String(a.id) === form.propertyId)

    // TODO: send this (and the real photo) to the Laravel API once the backend is ready
    const report = addReport({
      propertyId: property.id,
      propertyName: property.name,
      category: form.category,
      details: form.details.trim(),
      evidenceName: evidence ? evidence.name : '',
    })

    setForm(EMPTY)
    setEvidence(null)
    setDone(`Report submitted. Your reference is ${report.reference}.`)
  }

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-2">
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Report An Issue</h1>
        <p className="mt-1 text-xs text-slate-500">
          Tell us about a safety problem or a listing that doesn’t match reality.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <Field
            as="select"
            label="Property"
            value={form.propertyId}
            onChange={set('propertyId')}
            error={errors.propertyId}
          >
            <option value="">Select a property</option>
            {ACCOMMODATIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} · {a.location}
              </option>
            ))}
          </Field>

          <Field
            as="select"
            label="Category"
            value={form.category}
            onChange={set('category')}
            error={errors.category}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Field>

          <Field
            as="textarea"
            rows={5}
            label="What happened?"
            placeholder="Describe the issue, where it is, and when you noticed it."
            value={form.details}
            onChange={set('details')}
            error={errors.details}
          />

          <div>
            <p className="text-[11px] font-semibold text-slate-800">Photo (optional)</p>
            <div className="mt-1.5 flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
              <p className="truncate text-xs text-slate-600">
                {evidence ? evidence.name : 'JPG or PNG up to 10 MB'}
              </p>
              <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
                {evidence && (
                  <button
                    type="button"
                    onClick={() => setEvidence(null)}
                    className="text-slate-500 hover:text-slate-800"
                  >
                    Remove
                  </button>
                )}
                <label className="cursor-pointer text-brand hover:underline focus-within:underline">
                  {evidence ? 'Replace' : 'Choose'}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={handleFile}
                  />
                </label>
              </div>
            </div>
            {errors.evidence && (
              <p className="mt-1 text-[11px] text-red-600">{errors.evidence}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              Submit report
            </button>
            {done && (
              <p className="flex items-center gap-1 text-[11px] text-green-700" role="status">
                <Check size={13} />
                {done}
              </p>
            )}
          </div>

          <p className="text-[11px] text-slate-500">
            Reports are saved here for now. They will reach the LGU once the system is
            connected to the server.
          </p>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">My reports</h2>

        {reports.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">You haven’t submitted any reports yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {reports.map((r) => (
              <li key={r.id} className="rounded-xl border border-slate-100 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">{r.category}</p>
                  <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    {r.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium text-brand">{r.propertyName}</p>
                <p className="mt-1.5 text-[11px] text-slate-700">{r.details}</p>
                <p className="mt-2 text-[10px] text-slate-500">
                  {r.reference} · {formatDate(r.at)}
                  {r.evidenceName ? ` · Photo: ${r.evidenceName}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}