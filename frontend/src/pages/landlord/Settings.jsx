import { useState } from 'react'
import { Check } from 'lucide-react'
import Field from '../../components/Field'
import { useProfile } from '../../context/ProfileContext'

const LEAD_OPTIONS = [7, 14, 30, 60]

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="text-[10px] text-slate-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-xs font-semibold text-slate-900">{label}</p>
        <p className="text-[10px] text-slate-500">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-brand' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-4' : ''
          }`}
        />
      </button>
    </div>
  )
}

function SaveRow({ label, note }) {
  return (
    <div className="mt-5 flex items-center gap-3">
      <button
        type="submit"
        className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
      >
        {label}
      </button>
      {note && (
        <p className="flex items-center gap-1 text-[11px] text-green-700" role="status">
          <Check size={13} />
          {note}
        </p>
      )}
    </div>
  )
}

export default function Settings() {
  const { profile, updateProfile, updatePrefs } = useProfile()

  const [info, setInfo] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
  })
  const [infoErrors, setInfoErrors] = useState({})
  const [prefs, setPrefs] = useState(profile.prefs)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState({})
  const [notes, setNotes] = useState({})

  const setNote = (key, value = '') => setNotes((n) => ({ ...n, [key]: value }))

  function editInfo(field) {
    return (e) => {
      setInfo((i) => ({ ...i, [field]: e.target.value }))
      setInfoErrors((er) => ({ ...er, [field]: undefined }))
      setNote('info')
    }
  }

  function editPw(field) {
    return (e) => {
      setPw((p) => ({ ...p, [field]: e.target.value }))
      setPwErrors((er) => ({ ...er, [field]: undefined }))
      setNote('pw')
    }
  }

  function saveInfo(e) {
    e.preventDefault()
    const found = {}
    if (!info.name.trim()) found.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(info.email.trim())) found.email = 'Enter a valid email'
    const phone = info.phone.replace(/[\s-]/g, '')
    if (!/^(09|\+639)\d{9}$/.test(phone)) {
      found.phone = 'Enter a valid mobile number, like 0917 555 0148'
    }
    setInfoErrors(found)
    if (Object.keys(found).length > 0) return

    // TODO: send this to the Laravel API once the backend is ready
    updateProfile({
      name: info.name.trim(),
      email: info.email.trim(),
      phone: info.phone.trim(),
    })
    setNote('info', 'Profile saved')
  }

  function savePrefs(e) {
    e.preventDefault()
    // TODO: send this to the Laravel API once the backend is ready
    updatePrefs(prefs)
    setNote('prefs', 'Preferences saved')
  }

  function savePassword(e) {
    e.preventDefault()
    const found = {}
    if (!pw.current) found.current = 'Enter your current password'
    if (pw.next.length < 8) found.next = 'Use at least 8 characters'
    if (pw.confirm !== pw.next) found.confirm = 'Passwords do not match'
    setPwErrors(found)
    if (Object.keys(found).length > 0) return

    // TODO: send this to the Laravel API once the backend is ready
    setPw({ current: '', next: '', confirm: '' })
    setNote('pw', 'Checked. It will be applied once accounts are connected.')
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="space-y-5">
        <Card title="Profile" subtitle="Your name and contact details.">
          <form onSubmit={saveInfo} noValidate className="space-y-4">
            <Field
              label="Full name"
              value={info.name}
              onChange={editInfo('name')}
              error={infoErrors.name}
            />
            <Field
              label="Email"
              type="email"
              value={info.email}
              onChange={editInfo('email')}
              error={infoErrors.email}
            />
            <Field
              label="Mobile number"
              inputMode="tel"
              value={info.phone}
              onChange={editInfo('phone')}
              error={infoErrors.phone}
            />
            <SaveRow label="Save changes" note={notes.info} />
          </form>
        </Card>

        <Card title="Change password" subtitle="Use at least 8 characters.">
          <form onSubmit={savePassword} noValidate className="space-y-4">
            <Field
              label="Current password"
              type="password"
              autoComplete="current-password"
              value={pw.current}
              onChange={editPw('current')}
              error={pwErrors.current}
            />
            <Field
              label="New password"
              type="password"
              autoComplete="new-password"
              value={pw.next}
              onChange={editPw('next')}
              error={pwErrors.next}
            />
            <Field
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={pw.confirm}
              onChange={editPw('confirm')}
              error={pwErrors.confirm}
            />
            <SaveRow label="Update password" note={notes.pw} />
          </form>
        </Card>
      </div>

      <Card
        title="Notification preferences"
        subtitle="In-app alerts are always on. Choose how else you want to be reminded."
      >
        <form onSubmit={savePrefs}>
          <div className="divide-y divide-slate-100">
            <Toggle
              label="Email reminders"
              hint="Permit expiry and LGU updates sent to your email."
              checked={prefs.email}
              onChange={(value) => {
                setPrefs((p) => ({ ...p, email: value }))
                setNote('prefs')
              }}
            />
            <Toggle
              label="SMS reminders"
              hint="Text messages to your mobile number. SMS isn’t connected yet."
              checked={prefs.sms}
              onChange={(value) => {
                setPrefs((p) => ({ ...p, sms: value }))
                setNote('prefs')
              }}
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="lead-days"
              className="block text-[11px] font-semibold text-slate-800"
            >
              Remind me before a permit expires
            </label>
            <select
              id="lead-days"
              value={prefs.leadDays}
              onChange={(e) => {
                setPrefs((p) => ({ ...p, leadDays: Number(e.target.value) }))
                setNote('prefs')
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-brand"
            >
              {LEAD_OPTIONS.map((days) => (
                <option key={days} value={days}>
                  {days} days before
                </option>
              ))}
            </select>
          </div>

          <SaveRow label="Save preferences" note={notes.prefs} />
        </form>
      </Card>
    </div>
  )
}