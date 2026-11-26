import { useState } from 'react'
import Field from '../../../components/Field'
import { INSPECTION_AREAS, STAFF_NAME, formatDate, todayISO } from '../../../data/lguData'
import { useLgu } from '../../../context/LguContext'

const EMPTY = { area: 'Building review', date: '', result: 'Passed', findings: '' }

export default function InspectionsTab({ app, review }) {
  const { addInspection } = useLgu()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }))
      setErrors((er) => ({ ...er, [field]: undefined }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = {}
    if (!form.date) found.date = 'Select the inspection date'
    if (form.result === 'Failed' && !form.findings.trim()) {
      found.findings = 'Describe what failed'
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return

    addInspection(app.id, { ...form, findings: form.findings.trim() })
    setForm({ ...EMPTY, area: form.area })
  }

  // The newest result in each area is the one used for approval
  const current = new Set()
  const history = review.inspections.map((item) => {
    const counts = !current.has(item.area)
    current.add(item.area)
    return { ...item, counts }
  })

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900">Record inspection</h2>
          <p className="mt-1 text-[11px] text-slate-500">Recorded under your name, {STAFF_NAME}.</p>
        </div>

        <Field as="select" label="Inspection area" value={form.area} onChange={set('area')}>
          {INSPECTION_AREAS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Date"
            type="date"
            max={todayISO()}
            value={form.date}
            onChange={set('date')}
            error={errors.date}
          />
          <Field as="select" label="Result" value={form.result} onChange={set('result')}>
            <option value="Passed">Passed</option>
            <option value="Failed">Failed</option>
          </Field>
        </div>

        <Field
          as="textarea"
          rows={4}
          label="Findings"
          placeholder="Write clear observations for the owner."
          value={form.findings}
          onChange={set('findings')}
          error={errors.findings}
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          Save inspection
        </button>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">Inspection history</h2>
        <p className="mt-1 text-[11px] text-slate-500">
          The latest result in each area is used for approval.
        </p>

        {history.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">No inspections recorded.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {history.map((item) => (
              <li key={item.id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold text-slate-900">{item.area}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      item.result === 'Passed'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {item.result}
                  </span>
                  {item.counts && (
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand">
                      Counts for approval
                    </span>
                  )}
                </div>
                {item.findings && (
                  <p className="mt-1.5 text-[11px] text-slate-700">{item.findings}</p>
                )}
                <p className="mt-1 text-[10px] text-slate-500">
                  {formatDate(item.date)} · {item.by}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}