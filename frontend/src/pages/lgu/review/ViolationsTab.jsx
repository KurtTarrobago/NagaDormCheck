import { useState } from 'react'
import Field from '../../../components/Field'
import { SEVERITIES, VIOLATION_AREAS, formatDate, todayISO } from '../../../data/lguData'
import { useLgu } from '../../../context/LguContext'

const EMPTY = { area: 'Fire safety', text: '', severity: 'Minor', deadline: '' }

const SEVERITY_STYLES = {
  Minor: 'bg-amber-50 text-amber-800',
  Major: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
}

export default function ViolationsTab({ app, review }) {
  const { addViolation, resolveViolation } = useLgu()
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
    if (!form.text.trim()) found.text = 'Describe the violation'
    if (!form.deadline) found.deadline = 'Set a deadline'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    addViolation(app.id, { ...form, text: form.text.trim() })
    setForm({ ...EMPTY, area: form.area })
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900">Record violation</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            Open violations are shown publicly until resolved.
          </p>
        </div>

        <Field as="select" label="Area" value={form.area} onChange={set('area')}>
          {VIOLATION_AREAS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Field>

        <Field
          label="Violation"
          placeholder="e.g. Blocked fire exit"
          value={form.text}
          onChange={set('text')}
          error={errors.text}
        />

        <div className="grid grid-cols-2 gap-3">
          <Field as="select" label="Severity" value={form.severity} onChange={set('severity')}>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Field>
          <Field
            label="Deadline"
            type="date"
            min={todayISO()}
            value={form.deadline}
            onChange={set('deadline')}
            error={errors.deadline}
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
        >
          Add violation
        </button>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">Violation record</h2>
        <p className="mt-1 text-[11px] text-slate-500">
          Resolve only after correction proof or re-inspection.
        </p>

        {review.violations.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">No violations recorded.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {review.violations.map((v) => {
              const open = v.status === 'Open'
              const overdue = open && v.deadline < todayISO()
              return (
                <li key={v.id} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-slate-900">{v.area}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${SEVERITY_STYLES[v.severity]}`}
                    >
                      {v.severity}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        open ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                      }`}
                    >
                      {v.status}
                    </span>
                    {overdue && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Overdue
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-700">{v.text}</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-[10px] text-slate-500">
                      Deadline {formatDate(v.deadline)}
                    </p>
                    {open && (
                      <button
                        type="button"
                        onClick={() => resolveViolation(app.id, v)}
                        className="text-[11px] font-semibold text-brand hover:underline"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}